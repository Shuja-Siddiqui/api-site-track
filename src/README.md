# Server Architecture

## Folder Structure

```
server/
├── controllers/          # Request handlers and business logic
│   └── accountsController.ts
├── services/            # Business logic and data access
│   └── accountsService.ts
├── routes/              # API route definitions
│   ├── index.ts
│   └── accounts.ts
├── middleware/          # Custom middleware functions
│   └── validation.ts
├── types/               # TypeScript type definitions
│   └── accounts.ts
├── docs/                # API documentation
│   └── accounts-api.md
├── db.ts                # Database configuration
├── routes.ts            # Main route registration
├── index.ts             # Server entry point
└── vite.ts              # Vite configuration
```

## Architecture Overview

### 1. Controllers Layer (`controllers/`)
- Handle HTTP requests and responses
- Validate input data
- Call appropriate services
- Format responses
- Handle errors

### 2. Services Layer (`services/`)
- Contains business logic
- Database operations
- Data transformation
- Complex queries and aggregations
- Reusable across different controllers

### 3. Routes Layer (`routes/`)
- Define API endpoints
- Route HTTP methods to controllers
- Apply middleware
- Handle route-specific logic

### 4. Middleware Layer (`middleware/`)
- Request validation
- Authentication/authorization
- Error handling
- Logging
- Cross-cutting concerns

### 5. Types Layer (`types/`)
- TypeScript interfaces
- Request/response types
- Service method signatures
- API contracts

## Accounts Module

The accounts module demonstrates the complete CRUD implementation:

### Features
- ✅ **Full CRUD Operations**: Create, Read, Update, Delete
- ✅ **Advanced Filtering**: Search, status, type filters
- ✅ **Pagination**: Page-based pagination support
- ✅ **Statistics**: Comprehensive account analytics
- ✅ **Validation**: Input validation with detailed error messages
- ✅ **Error Handling**: Proper HTTP status codes and error responses
- ✅ **Type Safety**: Full TypeScript support

### API Endpoints
```
GET    /api/accounts          # Get all accounts
GET    /api/accounts/stats    # Get account statistics
GET    /api/accounts/:id      # Get account by ID
POST   /api/accounts          # Create new account
PUT    /api/accounts/:id     # Update account
DELETE /api/accounts/:id     # Delete account
```

### Query Parameters
- `search`: Search in name, account_number, handler
- `status`: Filter by active/inactive status
- `account_type`: Filter by petty/bank/cash type
- `page`: Page number for pagination
- `limit`: Items per page

## Database Integration

### Default Values
All tables are configured with proper default values:
- **Timestamps**: `created_at`, `updated_at` auto-set to NOW()
- **Status Fields**: Default to appropriate values
- **Numeric Fields**: Default to 0.0 for amounts
- **Required Fields**: Proper validation and constraints

### Float Types
- `balance`: REAL (float) for precise calculations
- `quantity`: REAL (float) for fractional quantities
- `current_price`: REAL (float) for decimal pricing

## Error Handling

### Standardized Response Format
```json
{
  "success": boolean,
  "data": any,
  "message": string,
  "errors": Array<{
    "field": string,
    "message": string,
    "code": string
  }>
}
```

### HTTP Status Codes
- `200`: Success
- `201`: Created
- `400`: Bad Request (Validation Error)
- `404`: Not Found
- `409`: Conflict (Duplicate)
- `500`: Internal Server Error

## Development Guidelines

### Adding New Modules
1. Create controller in `controllers/`
2. Create service in `services/`
3. Create routes in `routes/`
4. Add types in `types/`
5. Update main routes in `routes/index.ts`
6. Add documentation in `docs/`

### Code Organization
- **Single Responsibility**: Each file has one clear purpose
- **Separation of Concerns**: Clear boundaries between layers
- **Reusability**: Services can be used by multiple controllers
- **Type Safety**: Full TypeScript coverage
- **Error Handling**: Consistent error responses

### Best Practices
- Use async/await for database operations
- Validate input data with Zod schemas
- Handle errors gracefully with proper HTTP codes
- Use TypeScript interfaces for type safety
- Document API endpoints thoroughly
- Test all CRUD operations
- Implement proper logging

## Future Enhancements

### Planned Modules
- Products Inventory CRUD
- Vendors Management
- Clients Management
- Transactions CRUD
- Payables/Receivables Management

### Additional Features
- Authentication/Authorization
- Audit Logging
- Data Export/Import
- Advanced Reporting
- Real-time Notifications
- API Rate Limiting
