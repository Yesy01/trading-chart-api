# Development Log

## Objective

Develop a secure Trading Chart Alert API demonstrating authentication, authorization, validation, persistence and testing.

---

## Iteration 1

Project Initialisation

Completed

- Initialised Git repository
- Created Node project
- Installed Express
- Established project structure

---

## Iteration 2

Express Server

Completed

- Built initial Express application
- Separated application creation from server startup
- Added health endpoints

---

## Iteration 3

Database

Completed

- Added SQLite
- Created users table
- Created alerts table
- Enabled foreign key constraints

---

## Iteration 4

Authentication

Completed

- Registration
- Login
- Password hashing
- JWT generation
- Authentication middleware

---

## Iteration 5

Alert Management

Completed

- Create alerts
- Retrieve alerts
- Update alerts
- Delete alerts
- Ownership authorization

---

## Iteration 6

Validation

Completed

- Zod schemas
- Request validation
- Consistent validation responses

---

## Iteration 7

Live Market Monitoring

Initial implementation

Binance WebSocket

Issue encountered

HTTP 451 responses prevented successful connection from the development environment.

Resolution

Migrated to Coinbase Exchange's public WebSocket feed.

---

## Iteration 8

Testing

Completed

Implemented automated tests covering:

- Registration
- Login
- Authentication
- Authorization
- Validation
- CRUD operations
- Market evaluation logic



---

## Final Outcome

The project successfully demonstrates:

- Secure authentication
- Ownership-based authorization
- RESTful API design
- Persistent storage
- Live market monitoring
- Automated testing
- Maintainable architecture



