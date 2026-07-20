# TASK 4 — System Design

## Scenario

The booking API was fine at 1,000 users. After a marketing campaign it reached 50,000
users, and `GET /artists/search` now times out with MySQL CPU pegged at ~90% during peak.

## 1. Two most likely causes, and what to check first

The two most likely causes are **missing or unusable indexes on the search path** and
**expensive query patterns running on every request** (e.g. `LIKE '%term%'` wildcard
searches, `ORDER BY` over unindexed columns, or `OFFSET`-based pagination deep into the
result set). A close third is the **N+1 / no-caching** pattern where each search re-runs
heavy aggregate joins that never change between requests.

**What I would check first:** run `EXPLAIN` (and `EXPLAIN ANALYZE`) on the exact search
query to see whether it is doing full table scans (`type: ALL`, high `rows`, no `key`),
and enable the **slow query log** / `performance_schema` to find the top offenders by total
time. I would also check `SHOW PROCESSLIST` during peak to confirm the search query is the
one saturating CPU. This confirms the diagnosis before changing anything.

## 2. 48-hour fix (immediate load reduction, no rewrite)

1. **Add the right indexes** to the columns the search filters and sorts on (e.g. composite
   index on `(category, name)` and supporting indexes for status/location filters). This
   alone usually turns a full scan into an index seek and drops CPU dramatically. Adding an
   index online (`ALGORITHM=INPLACE`) avoids downtime.
2. **Cache hot search results** in Redis with a short TTL (30–60s). Popular searches repeat
   constantly after a campaign, so caching absorbs the majority of read traffic and takes
   pressure off MySQL immediately.

If the search is a `LIKE '%...%'` scan, I would also switch it to a prefix search or a
`FULLTEXT` index as a quick win.

## 3. Long-term fix and the trade-off

The right architectural solution is to **move search to a dedicated search engine**
(Elasticsearch / OpenSearch, or Postgres full-text / a managed search service) and keep
MySQL as the system of record. Artist documents are indexed asynchronously (via CDC or an
event stream) so search queries never touch the primary database. This scales reads
independently, supports fuzzy/relevance ranking and facets, and isolates search load.

**Trade-off:** I am accepting **eventual consistency** and **added operational complexity**.
The search index lags the source of truth by seconds and there is now a second data store to
run, monitor, and keep in sync. For a search/discovery feature this is an acceptable trade —
users tolerate a few seconds of staleness in exchange for fast, rich, and independently
scalable search.
