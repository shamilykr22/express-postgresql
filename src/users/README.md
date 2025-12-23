# Users Module

Simple user management with GET and CREATE operations using a clean layered architecture.

## Architecture Layers

### 1. **Database Layer** (`users.db.js`)
- Direct database operations
- Methods: `findAll()`, `create()`

### 2. **Service Layer** (`users.service.js`)
- Business logic and validation
- Methods: `getAllUsers()`, `createUser()`

### 3. **Controller Layer** (`users.controller.js`)
- HTTP request/response handling
- Methods: `getAllUsers()`, `createUser()`

### 4. **Router Layer** (`users.routes.js`)
- Route definitions: GET, POST

## API Endpoints

### Get All Users
```
GET /api/users
```

**Response:**
```json
[
  {
    "id": 1,
    "username": "john_doe",
    "email": "john@example.com",
    "created_at": "2025-12-23T10:00:00.000Z"
  }
]
```

### Create User
```
POST /api/users
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "secure_password"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "username": "john_doe",
  "email": "john@example.com",
  "created_at": "2025-12-23T10:00:00.000Z"
}
```

## Database Schema

Create the `users` table in PostgreSQL:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## Testing

```bash
# Create a user
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"test_user","email":"test@example.com","password":"password123"}'

# Get all users
curl http://localhost:3000/api/users
```

## Security Notes

⚠️ **IMPORTANT**: Passwords are stored in plain text. For production:
1. Install bcrypt: `npm install bcrypt`
2. Hash passwords before storing
3. Implement authentication (JWT)
4. Add rate limiting

