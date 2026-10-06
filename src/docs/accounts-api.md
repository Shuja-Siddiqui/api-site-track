# Accounts API Documentation

## Overview
This document describes the Accounts API endpoints for managing financial accounts in the procurement system.

## Base URL
```
/api/accounts
```

## Endpoints

### 1. Get All Accounts
**GET** `/api/accounts`

Retrieves all accounts with optional filtering and pagination.

#### Query Parameters
- `search` (string, optional): Search term for name, account number, or handler
- `status` (string, optional): Filter by status (`active` or `inactive`)
- `account_type` (string, optional): Filter by account type (`petty`, `bank`, or `cash`)
- `page` (number, optional): Page number for pagination
- `limit` (number, optional): Number of items per page

#### Example Request
```
GET /api/accounts?search=bank&status=active&page=1&limit=10
```

#### Response
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "name": "Main Bank Account",
      "account_number": "ACC001",
      "handler": "John Doe",
      "account_type": "bank",
      "balance": 10000.50,
      "status": "active",
      "city": "New York",
      "created_at": "2024-01-01T00:00:00Z",
      "updated_at": "2024-01-01T00:00:00Z"
    }
  ],
  "count": 1
}
```

### 2. Get Account Statistics
**GET** `/api/accounts/stats`

Retrieves comprehensive statistics about accounts.

#### Response
```json
{
  "success": true,
  "data": {
    "totalAccounts": 25,
    "activeAccounts": 20,
    "inactiveAccounts": 5,
    "totalBalance": 150000.75,
    "averageBalance": 6000.03,
    "maxBalance": 50000.00,
    "minBalance": 0.00,
    "accountTypes": [
      {
        "account_type": "bank",
        "count": 10
      },
      {
        "account_type": "petty",
        "count": 15
      }
    ]
  }
}
```

### 3. Get Account by ID
**GET** `/api/accounts/:id`

Retrieves a specific account by its ID.

#### Path Parameters
- `id` (string, required): Account UUID

#### Response
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "Main Bank Account",
    "account_number": "ACC001",
    "handler": "John Doe",
    "account_type": "bank",
    "balance": 10000.50,
    "status": "active",
    "city": "New York",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

### 4. Create Account
**POST** `/api/accounts`

Creates a new account.

#### Request Body
```json
{
  "name": "Main Bank Account",
  "account_number": "ACC001",
  "handler": "John Doe",
  "account_type": "bank",
  "balance": 10000.50,
  "status": "active",
  "city": "New York"
}
```

#### Required Fields
- `name` (string): Account name
- `account_number` (string): Unique account identifier
- `account_type` (string): Type of account (`petty`, `bank`, or `cash`)

#### Optional Fields
- `handler` (string): Person managing the account
- `balance` (number): Initial balance (default: 0.0)
- `status` (string): Account status (default: `active`)
- `city` (string): City/location

#### Response
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "id": "uuid",
    "name": "Main Bank Account",
    "account_number": "ACC001",
    "handler": "John Doe",
    "account_type": "bank",
    "balance": 10000.50,
    "status": "active",
    "city": "New York",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T00:00:00Z"
  }
}
```

### 5. Update Account
**PUT** `/api/accounts/:id`

Updates an existing account.

#### Path Parameters
- `id` (string, required): Account UUID

#### Request Body
```json
{
  "name": "Updated Bank Account",
  "balance": 15000.75,
  "status": "active"
}
```

#### Response
```json
{
  "success": true,
  "message": "Account updated successfully",
  "data": {
    "id": "uuid",
    "name": "Updated Bank Account",
    "account_number": "ACC001",
    "handler": "John Doe",
    "account_type": "bank",
    "balance": 15000.75,
    "status": "active",
    "city": "New York",
    "created_at": "2024-01-01T00:00:00Z",
    "updated_at": "2024-01-01T12:00:00Z"
  }
}
```

### 6. Delete Account
**DELETE** `/api/accounts/:id`

Deletes an account.

#### Path Parameters
- `id` (string, required): Account UUID

#### Response
```json
{
  "success": true,
  "message": "Account deleted successfully"
}
```

## Error Responses

### Validation Error (400)
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "name",
      "message": "Account name is required",
      "code": "too_small"
    }
  ]
}
```

### Not Found (404)
```json
{
  "success": false,
  "message": "Account not found"
}
```

### Conflict (409)
```json
{
  "success": false,
  "message": "Account number already exists"
}
```

### Server Error (500)
```json
{
  "success": false,
  "message": "Failed to fetch accounts",
  "error": "Database connection error"
}
```

## Data Types

### Account Type Enum
- `petty`: Petty cash account
- `bank`: Bank account
- `cash`: Cash account

### Status Enum
- `active`: Active account
- `inactive`: Inactive account

### Field Constraints
- `name`: 1-100 characters
- `account_number`: 1-50 characters, unique
- `handler`: 0-100 characters
- `city`: 0-100 characters
- `balance`: Non-negative number (float)
- `account_type`: Required, must be one of the enum values
- `status`: Optional, defaults to `active`

## Usage Examples

### Create a Bank Account
```bash
curl -X POST /api/accounts \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Business Checking",
    "account_number": "CHK001",
    "account_type": "bank",
    "balance": 5000.00,
    "handler": "Finance Manager"
  }'
```

### Search Accounts
```bash
curl "/api/accounts?search=bank&status=active"
```

### Update Account Balance
```bash
curl -X PUT /api/accounts/uuid \
  -H "Content-Type: application/json" \
  -d '{"balance": 7500.25}'
```

