# Design Decisions

## Introduction

The objective of this project was to design a backend application that demonstrates sound software engineering principles within the scope of a small assessment.

Throughout the implementation, I prioritised simplicity, security, testability and maintainability over adding unnecessary features. Every major architectural decision was made with those goals in mind.

This document explains the reasoning behind the most significant design decisions and the trade-offs considered during development.

---

# 1. Why Express?

I selected Express because it provides a lightweight and well-established framework for building REST APIs without introducing unnecessary abstraction.

For a project of this size, Express offers enough structure to organise routes, middleware and business logic while remaining flexible and easy to understand.

More opinionated frameworks such as NestJS were considered unnecessary for the assessment because they introduce additional complexity that does not directly contribute to solving the problem.

---

# 2. Why SQLite?

The application uses SQLite through the `better-sqlite3` package.

The assessment does not require a distributed or production-scale database, therefore SQLite was an appropriate choice because it:

- requires no external database server
- is simple to configure
- stores data persistently
- integrates well with automated tests
- reduces setup complexity for reviewers

For automated testing, an in-memory SQLite database is used. This allows each test suite to execute in complete isolation without affecting development data.

If the application were to evolve into a production service, PostgreSQL would likely become the preferred database due to its scalability, concurrency support and advanced indexing capabilities.

---

# 3. Why JWT Authentication?

The application uses JSON Web Tokens (JWT) for authentication.

JWT was chosen because it allows authenticated requests without maintaining server-side session state.

After successful login, the server issues a signed token containing the user's identity. Every protected request includes that token in the Authorization header.

Advantages of this approach include:

- stateless authentication
- straightforward API integration
- simple middleware implementation
- good separation between authentication and business logic

The token intentionally contains only the minimum information required to identify the authenticated user.

Passwords are never included within the token.

---

# 4. Why Password Hashing?

User passwords are hashed using bcrypt before storage.

Passwords should never be stored in plain text because a database compromise would immediately expose every user's credentials.

Instead, bcrypt performs one-way hashing with a configurable computational cost.

During login, submitted passwords are compared against the stored hash rather than the original password.

This significantly improves credential security while remaining simple to implement.

---

# 5. Why Separate app.js and server.js?

The Express application is intentionally separated into two files.

```
app.js
```

constructs the application.

```
server.js
```

starts the HTTP server.

This separation allows the application to be imported directly into automated tests without starting an actual network server.

This improves:

- testability
- maintainability
- separation of concerns

It also keeps the application's responsibilities clearly defined.

---

# 6. Why Use Dependency Injection?

Rather than allowing the application to create its own database instance internally, the database is injected into the application during startup.

Instead of:

```
App
 └── Creates Database
```

the architecture becomes:

```
Database
      │
      ▼
Application
```

This approach allows production and testing environments to use different database instances without modifying application logic.

During testing, every test suite receives a fresh in-memory database.

This eliminates shared state between tests and improves reliability.

---

# 7. Why Separate Authentication from Business Logic?

Authentication is handled by dedicated middleware before any protected route executes.

The middleware has a single responsibility:

- verify the JWT
- identify the authenticated user
- attach the user to the request

Business logic never performs authentication itself.

Instead, route handlers assume authentication has already succeeded and simply use:

```javascript
req.user
```

This reduces duplication and keeps authentication concerns isolated.

---

# 8. Why Ownership-Based Authorization?

One of the assessment requirements is ownership-based authorization.

Simply authenticating users is insufficient.

Every request must also verify ownership of the requested resource.

For that reason, ownership is enforced directly within database queries.

Instead of querying by alert ID alone:

```sql
WHERE id = ?
```

the application queries using both:

```sql
WHERE id = ?
AND user_id = ?
```

This prevents authenticated users from accessing alerts that belong to another account.

If the alert does not belong to the authenticated user, the API returns:

```
404 Not Found
```

rather than revealing whether another user's resource exists.

---

# 9. Why Validate Before Database Operations?

All incoming request bodies are validated using Zod before any database queries are executed.

This provides several advantages:

- prevents malformed requests
- avoids unnecessary database work
- produces consistent validation responses
- keeps business logic simpler

Validation is treated as a boundary concern rather than something individual route handlers repeatedly implement.

---

# 10. Why Centralised Error Handling?

Unexpected errors are handled through dedicated Express error middleware.

This ensures that:

- clients receive consistent error responses
- stack traces are not exposed
- unexpected failures remain predictable

Centralising error handling also keeps individual route handlers focused on business logic.

---

# 11. Why Introduce Live Market Monitoring?

The assessment only required a Trading Chart Alert API.

A basic implementation could simply store alert definitions.

However, I chose to extend the project by integrating live market data so that alerts progress through their complete lifecycle.

Instead of existing only as stored records, alerts are evaluated continuously against real market prices.

This demonstrates:

- event-driven thinking
- background processing
- integration with external services
- separation between API requests and asynchronous processing

Importantly, the market monitoring service remains independent from the REST API.

The API manages users and alerts.

The monitoring service evaluates market prices.

Each component has a single responsibility.

---

# 12. Why Coinbase Instead of Binance?

The original implementation used Binance's public WebSocket market stream.

During development, the connection consistently returned HTTP 451 responses from the development environment.

Rather than attempting to bypass provider restrictions, the implementation was migrated to Coinbase Exchange's public WebSocket feed.

This preserved the intended functionality while ensuring the project remained accessible and reproducible for reviewers.

Documenting this change also provides an accurate record of an engineering trade-off encountered during development.

---

# 13. Why Automated Tests?

Automated testing provides confidence that the application's behaviour remains correct as new functionality is added.

The project includes both integration and unit tests.

Integration tests verify complete request flows including:

- registration
- login
- authentication
- authorization
- CRUD operations

Unit tests verify isolated business logic, including alert evaluation without requiring a live WebSocket connection.

Testing the market evaluation logic independently makes failures easier to diagnose and reduces dependence on external services.

---

# 14. Why No Frontend?

The assessment specifically evaluates backend development.

For that reason, effort was focused on:

- API design
- authentication
- authorization
- persistence
- testing
- documentation

Building a frontend would increase development scope without improving demonstration of the backend competencies the assessment is designed to measure.

The API is fully consumable through HTTP clients such as Postman, curl or any future frontend application.

---

# Trade-offs Considered

Throughout development several trade-offs were intentionally made.

| Decision | Benefit | Trade-off |
|----------|----------|-----------|
| SQLite instead of PostgreSQL | Simpler setup | Less scalable |
| JWT instead of sessions | Stateless authentication | Token revocation requires additional mechanisms |
| Express instead of NestJS | Lower complexity | Fewer built-in architectural conventions |
| Coinbase WebSocket | Public real-time data | Single exchange integration |
| No frontend | Stronger backend focus | Less visual demonstration |

---

# Future Engineering Improvements

Given additional development time, I would prioritise the following improvements:

- Background job queue for alert processing
- Multiple trading pairs
- Email and push notifications
- Refresh token support
- Rate limiting
- Request logging
- Docker containerisation
- OpenAPI (Swagger) documentation
- CI/CD pipeline
- PostgreSQL migration
- Alert history and audit logging

---

# Final Reflection

The objective of this project was to produce a backend application that demonstrates secure authentication, ownership-based authorization, validation, persistence, automated testing and maintainable architecture while remaining appropriately scoped for the assessment.

Where trade-offs were necessary, I consistently favoured clarity, correctness and maintainability over unnecessary complexity. The resulting implementation is intentionally modular, well-tested and structured so that additional functionality can be introduced without significant architectural changes.
