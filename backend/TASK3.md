# TASK 3 — SQL & Database

## Task A — Leaderboard query

Endpoint: `GET /artists/leaderboard`

Return the **top 10 artists by average review score over the last 90 days**, including
only artists with **at least 5 reviews** in that period. Each row contains the artist
name, category, average score (2 decimals), total review count, and total completed
booking count. Ordered by average score descending, with total completed booking count
as the tiebreaker.

> Note: In the running application, reviews and artist profiles live in MongoDB while
> bookings/users live in MySQL. This SQL is written for the relational modelling exercise
> (i.e. assuming `artists`, `reviews`, and `bookings` all live in MySQL, as in Task B).

```sql
SELECT
    a.name                                   AS artist_name,
    a.category                               AS category,
    ROUND(AVG(r.score), 2)                   AS average_score,
    COUNT(DISTINCT r.id)                     AS total_review_count,
    COUNT(DISTINCT cb.id)                    AS total_completed_bookings
FROM artists a
JOIN reviews r
    ON r.artist_id = a.id
    AND r.created_at >= (NOW() - INTERVAL 90 DAY)
LEFT JOIN bookings cb
    ON cb.artist_id = a.id
    AND cb.status = 'completed'
GROUP BY a.id, a.name, a.category
HAVING COUNT(DISTINCT r.id) >= 5
ORDER BY average_score DESC, total_completed_bookings DESC
LIMIT 10;
```

**Notes on correctness**

- `COUNT(DISTINCT ...)` is used on both `reviews` and `bookings` because joining the two
  tables together produces a cartesian fan-out (each review row is multiplied by each
  completed booking row). `DISTINCT` collapses that back to true counts.
- The 90-day window is applied in the `JOIN ... ON` clause for reviews so the `HAVING`
  count reflects only reviews within the period.
- If completed-booking counts do not need to respect the 90-day window (the requirement
  scopes the window to *reviews*), the `bookings` join stays unfiltered by date as above.

### Which indexes would you add, and why?

1. **`reviews (artist_id, created_at, score)`** — a composite/covering index.
   - The query filters reviews by `created_at >= NOW() - 90 days` and groups by
     `artist_id`, averaging `score`. This index lets MySQL seek by `artist_id`, range-scan
     the recent `created_at` window, and read `score` straight from the index without
     touching the table (covering index → no random row lookups).

2. **`bookings (artist_id, status)`** — supports counting completed bookings per artist.
   - The completed-booking count filters on `status = 'completed'` per `artist_id`, so this
     composite index makes that aggregation an index-only range scan.

3. **`reviews (created_at)`** (secondary, if many single-artist lookups exist) — helps other
   time-bounded review queries, though the composite in (1) usually supersedes it here.

The leading column of each composite is the equality/group key (`artist_id`), followed by
the range column (`created_at`), which is the correct column order for B-tree indexes.

### At very large scale (tens of millions of rows), how would you avoid running this on every request?

- **Precompute and cache.** The leaderboard changes slowly, so compute it on a schedule
  (e.g. every 5–15 minutes) via a cron/worker and store the top-N result in a fast store
  (Redis, or a `leaderboard_snapshot` table). Requests then read the cached snapshot in O(1)
  instead of scanning millions of rows. Trade-off: results are eventually consistent within
  the refresh interval, which is acceptable for a leaderboard.
- **Maintain rollups incrementally.** Keep a per-artist aggregate table
  (`artist_review_stats`: rolling review count, score sum, completed bookings) updated on
  write (or via a materialized view / summary job). The leaderboard then reads pre-aggregated
  rows and only needs an `ORDER BY ... LIMIT 10`.
- Combine both: incremental rollups for correctness + a cached top-N for read latency.

---

## Task B — Schema audit

Original schema:

```sql
CREATE TABLE artists (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(255),
  category VARCHAR(255),
  hourly_rate FLOAT,
  created_at DATETIME
);

CREATE TABLE bookings (
  id INT PRIMARY KEY AUTO_INCREMENT,
  artist_id INT,
  client_id INT,
  status VARCHAR(50),
  amount FLOAT,
  event_start DATETIME,
  event_end DATETIME,
  created_at DATETIME
);

CREATE TABLE reviews (
  id INT PRIMARY KEY AUTO_INCREMENT,
  booking_id INT,
  artist_id INT,
  score INT,
  comment TEXT,
  created_at DATETIME
);
```

### Problem 1 — Money stored as `FLOAT` (`hourly_rate`, `amount`)

- **Problem:** `FLOAT`/`DOUBLE` are binary floating-point types and cannot represent decimal
  currency values exactly (e.g. `0.1 + 0.2 != 0.3`).
- **Why it matters:** Rounding drift corrupts financial totals, invoices, and payouts — a
  correctness and trust issue that is very hard to reconcile later.
- **Fix:**

```sql
ALTER TABLE artists  MODIFY hourly_rate DECIMAL(10,2) NOT NULL;
ALTER TABLE bookings MODIFY amount      DECIMAL(10,2) NOT NULL DEFAULT 0.00;
```

### Problem 2 — No foreign keys / referential integrity

- **Problem:** `bookings.artist_id`, `bookings.client_id`, `reviews.booking_id`, and
  `reviews.artist_id` are plain `INT`s with no `FOREIGN KEY` constraints.
- **Why it matters:** Nothing prevents orphaned rows (a review pointing at a deleted booking,
  a booking for a non-existent artist), leading to broken joins and data corruption.
- **Fix:**

```sql
ALTER TABLE bookings
  ADD CONSTRAINT fk_bookings_artist FOREIGN KEY (artist_id) REFERENCES artists(id),
  ADD CONSTRAINT fk_bookings_client FOREIGN KEY (client_id) REFERENCES users(id);

ALTER TABLE reviews
  ADD CONSTRAINT fk_reviews_booking FOREIGN KEY (booking_id) REFERENCES bookings(id),
  ADD CONSTRAINT fk_reviews_artist  FOREIGN KEY (artist_id)  REFERENCES artists(id);
```

### Problem 3 — Missing indexes on foreign-key / filter columns

- **Problem:** No indexes on `bookings.artist_id`, `bookings.client_id`, `bookings.status`,
  `reviews.artist_id`, `reviews.booking_id`, or `reviews.created_at`.
- **Why it matters:** Every join and filter (e.g. reviews per artist, bookings per artist,
  status filters) degrades into a full table scan as the tables grow — the direct cause of
  the kind of slowdown described in Task 4.
- **Fix:**

```sql
CREATE INDEX idx_bookings_artist_status ON bookings (artist_id, status);
CREATE INDEX idx_bookings_client        ON bookings (client_id);
CREATE INDEX idx_reviews_artist_created ON reviews (artist_id, created_at, score);
CREATE UNIQUE INDEX uq_reviews_booking  ON reviews (booking_id); -- see Problem 5
```

### Problem 4 — No constraints on nullability, enums, defaults, or value ranges

- **Problem:** `status` is a free-form `VARCHAR(50)` (any string allowed), `score` has no
  bounds (could be `-1` or `999`), key columns are nullable, and `created_at` has no default.
- **Why it matters:** Invalid/typo statuses (`"Confirmed"`, `"done"`) break the state machine
  and reporting; out-of-range scores corrupt averages; missing `created_at` breaks
  time-window queries.
- **Fix:**

```sql
ALTER TABLE bookings
  MODIFY status ENUM('pending','confirmed','in_progress','completed','cancelled')
    NOT NULL DEFAULT 'pending',
  MODIFY created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE reviews
  MODIFY score TINYINT NOT NULL,
  ADD CONSTRAINT chk_reviews_score CHECK (score BETWEEN 1 AND 5),
  MODIFY created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE artists
  MODIFY name VARCHAR(255) NOT NULL,
  MODIFY created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP;
```

### Problem 5 — No uniqueness guarantee for one review per booking

- **Problem:** Nothing stops multiple reviews from being inserted for the same `booking_id`.
- **Why it matters:** A client (or a bug/retry) could submit many reviews for one completed
  booking, skewing the average score and review counts — inflating or tanking an artist's
  rating.
- **Fix:**

```sql
ALTER TABLE reviews
  ADD CONSTRAINT uq_reviews_booking UNIQUE (booking_id);
```

> Bonus consideration: `reviews.artist_id` is technically derivable from
> `bookings.artist_id` and is therefore denormalized. It is fine to keep for query
> performance, but it must be kept consistent with the parent booking (enforced in the
> application layer, or via a trigger).
