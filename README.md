# Artist Booking Platform

Full-stack technical-assignment project for booking performing artists. The backend is
an Express API backed by MySQL and MongoDB; the frontend is a Vite/React application.

## Project structure

```text
.
├── backend/   Node.js + Express API
└── frontend/  Vite + React SPA
```

## Prerequisites

- Node.js 18 or newer
- MySQL running locally
- MongoDB running locally

## Installation

Clone the repository, then install both applications:

```bash
git clone <repository-url>
cd backend-technical-assignment

cd backend
npm install

cd ../frontend
npm install
```

## Environment variables

Create local environment files from the committed examples:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Configure the MySQL connection, MongoDB URI, JWT secret, and frontend API URL in those
local files. Environment files are ignored by Git; only `.env.example` files should be
committed.

## Database setup and seed

The seed command creates the MySQL schema and loads sample data into both databases:

```bash
cd backend
npm run seed
```

This requires both MySQL and MongoDB to be running and reachable using the values in
`backend/.env`.

## Run locally

Start the API:

```bash
cd backend
npm start
```

The API runs at `http://localhost:4000` by default.

In another terminal, start the frontend:

```bash
cd frontend
npm run dev
```

The frontend runs at `http://localhost:5173` by default.

## Testing

```bash
cd backend
npm test
```

The integration suite exercises the booking-status endpoint, including the required
invalid-transition HTTP 422 case.

## Assignment documentation

- `backend/README.md` — API details, architecture, decisions, and trade-offs
- `backend/TASK3.md` — leaderboard SQL, indexing, scaling, and schema audit
- `backend/TASK4.md` — system-design response

## Decisions and trade-offs

- MySQL stores relational and transactional data: users, bookings, and payments.
- MongoDB stores artist profiles and reviews.
- Reviews are filtered against completed MySQL booking IDs before being returned.
- Repository-backed integration tests keep the HTTP stack realistic while avoiding a
  live-database dependency for the required state-transition test.

## Future improvements

- Add broader integration coverage for booking creation and review pagination.
- Add rate limiting and production security middleware.
- Add transactional protection around concurrent booking creation.
- Add CI with MySQL and MongoDB service containers.
