# Artist Booking Platform — Backend

Node.js + Express API for the Senior Backend Engineer assignment. Uses **MySQL** for
relational data (users, bookings, payments) and **MongoDB** for document data (artist
profiles, reviews). Authentication is stateless via **JWT** (no sessions, no cookies).

## Tech stack

- Node.js (v18+) + Express.js
- MySQL (`mysql2`) — users, bookings, payments
- MongoDB (`mongoose`) — artist profiles, reviews
- JWT (`jsonwebtoken`) + bcrypt (`bcryptjs`)
- Zod for request validation
- Jest + Supertest for the integration test

## Architecture

Clean, layered structure (MVC + services + repositories + middleware):

```
backend/
├── scripts/
│   ├── schema.sql            # MySQL schema (users, bookings, payments)
│   └── seed.js               # Seeds MySQL + MongoDB with sample data
├── src/
│   ├── config/               # env, mysql pool, mongo connection
│   ├── models/               # Mongoose models (ArtistProfile, Review)
│   ├── repositories/         # Data access (SQL + Mongo), parameterized queries
│   ├── services/             # Business logic (auth, bookings, reviews, artists)
│   ├── controllers/          # HTTP layer -> calls services
│   ├── routes/               # Express routers
│   ├── middleware/           # authenticate, authorize, validate, errorHandler
│   ├── validators/           # Zod schemas
│   ├── utils/                # response envelope, AppError, state machine, asyncHandler
│   ├── app.js                # Express app factory (no side effects — used by tests)
│   └── server.js             # Boots DBs + starts the HTTP server
└── tests/
    └── bookingStatus.test.js # Integration test: invalid transition -> 422
```

Request flow: `route → authenticate → authorize → validate → controller → service → repository`.

## Prerequisites

- Node.js v18 or above
- MySQL running locally
- MongoDB running locally

## Setup & run locally

```bash
# 1. Install dependencies
cd backend
npm install

# 2. Configure environment
cp .env.example .env
# edit .env with your local MySQL credentials if needed

# 3. Create the schema and seed both databases
npm run seed

# 4. Start the server
npm start
# -> http://localhost:4000
```

`npm run seed` applies `scripts/schema.sql` (creating the `artist_booking` database and
tables) and inserts sample users, bookings, payments, artist profiles, and reviews.

### Seeded login credentials

All seeded users share the password from `SEED_PASSWORD` (default `Password123!`).

| Role   | Email                 |
| ------ | --------------------- |
| Artist | `aria@example.com`    |
| Artist | `leo@example.com`     |
| Artist | `mia@example.com`     |
| Client | `client1@example.com` |
| Client | `client2@example.com` |

## Run the test

```bash
npm test
```

The integration test drives the full HTTP stack with Supertest and verifies that an invalid
booking status transition returns **HTTP 422** with an error message (plus valid-transition,
ownership, auth, and validation cases). The data layer is mocked so the test runs without a
live database.

## Response shape

Every endpoint returns a consistent envelope:

```json
{ "success": true, "data": {}, "error": null }
```

On error, `success` is `false`, `data` is `null`, and `error` is a message string.

## API endpoints

All routes except `POST /auth/login` require an `Authorization: Bearer <token>` header.

### `POST /auth/login`

Body: `{ "email": "...", "password": "..." }`

- Compares the password with bcrypt.
- Returns a signed JWT whose payload includes the user id (`sub`), `role`, and issued-at
  (`iat`).
- Returns `401` for invalid credentials without revealing which field was wrong.

```json
{ "success": true, "data": { "token": "...", "user": { "id": 1, "role": "client" } }, "error": null }
```

### `POST /bookings` (clients only)

Body: `{ "artist_id", "event_start", "event_end", "notes" }`

- `event_start`, `event_end` are ISO date strings.
- Rejects when `event_start` is in the past (`400`).
- Rejects when the artist already has a **confirmed** booking overlapping the window (`409`).
- Creates the booking with status `pending`.

### `PATCH /bookings/:id/status`

Body: `{ "status": "confirmed" | "in_progress" | "completed" | "cancelled" }`

Enforces the state machine (invalid transition → **HTTP 422**):

```
pending     -> confirmed      (artist approves)
confirmed   -> in_progress    (event started)
in_progress -> completed      (event done)
pending     -> cancelled      (either party, before confirmation)
confirmed   -> cancelled      (either party, after confirmation)
```

- An artist can only update bookings assigned to them.
- A client can only **cancel** — never confirm/progress/complete.

### `GET /artists/:id/reviews?page=1&limit=10`

- Returns only reviews from **completed** bookings.
- `summary`: `{ average (2dp), total, distribution: { "1".."5": count } }`.
- Paginated (`page`, `limit`), sorted most recent first.

### `GET /artists?category=` (supporting endpoint for the frontend)

Lists artist profiles for the listing page (optionally filtered by category).

## Security notes

- Passwords are hashed with bcrypt; only `password_hash` is stored.
- JWT is required on all protected routes; role checks guard mutations.
- All SQL uses parameterized queries (`?` placeholders) to prevent injection.
- Requests are validated/coerced with Zod before reaching business logic.
- No secrets are committed; configuration lives in `.env` (gitignored). `.env.example`
  documents the required variables.

## Decisions & trade-offs

- **Two databases as specified.** Reviews live in MongoDB, but "only reviews from completed
  bookings" requires the booking status from MySQL. The review service therefore reads the
  set of completed booking ids from MySQL and filters the Mongo query by that allow-list.
- **App factory pattern** (`createApp`) keeps the Express app free of side effects so the
  integration test can import it and mock the repository layer — a fast, deterministic test
  that needs no running databases.
- **Zod validation** keeps controllers thin and produces consistent `400` messages.
- **Repositories** isolate all data access, so business logic is storage-agnostic and easy
  to test.

## What I would do next (if I had more time)

- Add `POST /reviews` (create a review, enforcing one-per-completed-booking) and wire the
  live `GET /artists/leaderboard` implementation (SQL is in `TASK3.md`).
- Add refresh-token rotation and rate limiting on `/auth/login`.
- Add more integration tests (booking creation overlap/past-date, reviews pagination) and a
  CI workflow spinning up MySQL/Mongo service containers.
- Introduce a transaction around booking creation + payment initialization.
