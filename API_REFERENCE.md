# API Reference

## Overview

This document describes the REST API exposed by the Trading Chart Alert API.

All endpoints return JSON responses.

Authenticated endpoints require a valid JWT access token.

Base URL

```
http://localhost:3000
```

---

# Authentication

Protected endpoints require:

```
Authorization: Bearer <JWT_TOKEN>
```

---


# Health Check

## GET /

Returns the API status.

### Response

```json
{
    "message":"Trading Alert API is running"
}
```

---

## GET /health

Returns the application health status.

### Response

```json
{
    "status":"healthy"
}
```

---

# Authentication

## POST /auth/register

Registers a new user.

### Request

```json
{
    "email":"john@example.com",
    "password":"SecurePass123"
}
```

### Success

```
201 Created
```

```json
{
    "message":"User registered successfully",
    "user":{
        "id":1,
        "email":"john@example.com"
    }
}
```

---

### Other Errors I Tested 

Duplicate email

```
409 Conflict
```

Validation failure

```
400 Bad Request
```

---

## POST /auth/login

Authenticates an existing user.

### Request

```json
{
    "email":"john@example.com",
    "password":"SecurePass123"
}
```

### Success

```
200 OK
```

```json
{
    "message":"Login successful",
    "token":"eyJhbGc..."
}
```

---

# Alerts

## POST /alerts

Creates a new alert.

Authentication required.

### Request

```json
{
    "symbol":"BTC-USD",
    "condition":"above",
    "targetPrice":70000
}
```

### Success

```
201 Created
```

```json
{
    "message":"Alert created successfully",
    "alert":{
        ...
    }
}
```

---

## GET /alerts

Returns every alert owned by the authenticated user.

---

## GET /alerts/:id

Returns one alert.

Only the owner may retrieve it.

---

## PATCH /alerts/:id

Updates an existing alert.

Fields are optional.

Example

```json
{
    "targetPrice":75000
}
```

---

## DELETE /alerts/:id

Deletes an alert.

Returns

```json
{
    "message":"Alert deleted successfully"
}
```

---

# Alert Lifecycle

```
ACTIVE
   │
Market reaches condition
   │
   ▼
TRIGGERED
```

Triggered alerts record

- trigger price
- trigger timestamp

---

# Validation Rules

## Registration

- Valid email
- Password ≥ 8 characters

---

## Alerts

Symbol

- Required
- Letters, numbers and hyphens only

Condition

- above
- below

Target Price

- Positive number

---

# Authentication Flow

```
Register

↓

Login

↓

JWT

↓

Bearer Token

↓

Protected Endpoints
```
