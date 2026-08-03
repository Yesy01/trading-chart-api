# Trading Chart Alert API

An authenticated backend API for creating and managing price alerts on trading symbols. The application stores users and alerts in SQLite, protects alert operations with JWT authentication, and monitors live `BTC-USD` market data from Coinbase to automatically trigger matching alerts.

## Overview

This project was built as a backend engineering assessment with emphasis on:

- secure authentication
- ownership-based authorization
- input validation
- persistent storage
- live market integration
- automated testing
- maintainable project structure

## Features

- User registration with hashed passwords via `bcryptjs`
- User login with JWT token issuance
- Protected alert CRUD endpoints
- Ownership enforcement on all alert reads and writes
- Request validation with `zod`
- SQLite persistence via `better-sqlite3`
- Live market monitoring from Coinbase WebSocket feed
- Automatic alert triggering when `BTC-USD` reaches a target
- Integration and unit tests with `vitest` and `supertest`

## Tech Stack

| Technology | Purpose |
| --- | --- |
| Node.js | Runtime |
| Express | HTTP API |
| SQLite | Persistence |
| better-sqlite3 | SQLite driver |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT authentication |
| zod | Request validation |
| ws | Coinbase WebSocket client |
| vitest | Test runner |
| supertest | API integration testing |

## Project Structure

```text
src/
  app.js
  server.js
  db/
    database.js
  middleware/
    auth.js
    errorHandler.js
  routes/
    auth.routes.js
    alert.routes.js
  services/
    marketMonitor.js
  validation/
    schemas.js

tests/
  auth.test.js
  alerts.test.js
  marketMonitor.test.js
```

## Architecture

```text
Client
  -> Express API
  -> JWT Authentication
  -> Protected Routes
  -> SQLite Database

Coinbase WebSocket Feed
  -> Market Monitor Service
  -> Alert Evaluation
  -> Alert Status Updates
```

## Database Design

### `users`

| Field | Description |
| --- | --- |
| `id` | Primary key |
| `email` | Unique email address |
| `password_hash` | Hashed password |
| `created_at` | Creation timestamp |

### `alerts`

| Field | Description |
| --- | --- |
| `id` | Primary key |
| `user_id` | Owning user |
| `symbol` | Trading symbol |
| `condition` | `above` or `below` |
| `target_price` | Trigger threshold |
| `status` | `active` or `triggered` |
| `triggered_price` | Price that triggered the alert |
| `triggered_at` | Trigger timestamp |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

## Environment Variables

Create a `.env` file in the project root:

```env
PORT=3000
JWT_SECRET=replace-this-with-a-long-random-secret
DB_PATH=data/trading-alerts.db
```

## Installation

```bash
npm install
```

## Running the API

```bash
npm start
```

The server starts on `http://localhost:3000` by default. On startup it also opens a Coinbase WebSocket subscription for `BTC-USD` and evaluates active alerts against live ticker updates.

## API Endpoints

### Health

- `GET /`
- `GET /health`

### Authentication

- `POST /auth/register`
- `POST /auth/login`

### Alerts

All `/alerts` routes require an `Authorization: Bearer <token>` header.

- `POST /alerts`
- `GET /alerts`
- `GET /alerts/:id`
- `PATCH /alerts/:id`
- `DELETE /alerts/:id`

## Example Requests

### Register

```http
POST /auth/register
Content-Type: application/json

{
  "email": "trader@example.com",
  "password": "SecurePass123"
}
```

### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "trader@example.com",
  "password": "SecurePass123"
}
```

### Create Alert

```http
POST /alerts
Authorization: Bearer <token>
Content-Type: application/json

{
  "symbol": "BTC-USD",
  "condition": "above",
  "targetPrice": 70000
}
```

## Validation Rules

- `email` must be a valid email address
- `password` must be between 8 and 72 characters on registration
- `symbol` must be 2 to 20 characters and may contain letters, numbers, and hyphens
- `condition` must be `above` or `below`
- `targetPrice` must be a positive number

## Testing

Run the full test suite:

```bash
npm test
```

Current automated coverage includes:

- authentication flows
- validation failures
- ownership authorization
- alert CRUD operations
- market monitor trigger logic

## Screenshots

Repository structure:

![Repository structure](docs/screenshots/repo-structure.png)

Server startup and Coinbase connection:

![Server startup](docs/screenshots/server-startup.png)

Health endpoint check:

![Health check](docs/screenshots/health-check.png)

User registration:

![User registration](docs/screenshots/user-registration.png)

Login response:

![Login response](docs/screenshots/login-response.png)

Create alert request and response:

![Create alert](docs/screenshots/create-alert-request.png)

Triggered alert recorded by the API:

![Triggered alerts response](docs/screenshots/triggered-alerts-response.png)

Live market trigger log:

![Market trigger log](docs/screenshots/market-trigger-log.png)

Passing test suite:

![Passing test suite](docs/screenshots/test-suite-passing.png)

## Engineering Notes

- The Express app is separated from server startup to support isolated tests with in-memory databases.
- The database is injected into route modules, which keeps handlers easy to test and reason about.
- Authorization is enforced in database queries using the authenticated user id.
- Validation occurs before database writes.
- The market monitoring service is independent of the HTTP layer and can be tested separately.

## Future Improvements

- Support multiple market symbols beyond `BTC-USD`
- Add notification delivery via email, SMS, or push
- Add background jobs and retry handling
- Add Docker support
- Add rate limiting
- Add refresh tokens
- Publish OpenAPI documentation
