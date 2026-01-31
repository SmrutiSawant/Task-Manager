# API Testing Guide

This document provides example requests for testing the Task Manager API using curl or tools like Postman.

## Base URL
```
http://localhost:3000/api
```

## Authentication Tests

### 1. Register New User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Expected Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": 1,
      "username": "testuser",
      "email": "test@example.com",
      "created_at": "2024-01-31T10:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login User
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

**Save the token from response for authenticated requests!**

### 3. Get Current User Profile
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Task Management Tests

### 4. Create Task (No Auth)
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Complete project documentation",
    "description": "Write comprehensive README and API docs",
    "status": "pending"
  }'
```

### 5. Create Task (With Auth)
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "User-specific task",
    "description": "This task belongs to authenticated user",
    "status": "in-progress"
  }'
```

### 6. Get All Tasks
```bash
curl -X GET http://localhost:3000/api/tasks
```

### 7. Get Tasks with Status Filter
```bash
# Get pending tasks
curl -X GET "http://localhost:3000/api/tasks?status=pending"

# Get in-progress tasks
curl -X GET "http://localhost:3000/api/tasks?status=in-progress"

# Get completed tasks
curl -X GET "http://localhost:3000/api/tasks?status=completed"
```

### 8. Get Single Task by ID
```bash
curl -X GET http://localhost:3000/api/tasks/1
```

### 9. Update Task
```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated task title",
    "status": "completed"
  }'
```

### 10. Update Task (Authenticated)
```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "status": "completed"
  }'
```

### 11. Delete Task
```bash
curl -X DELETE http://localhost:3000/api/tasks/1
```

### 12. Delete Task (Authenticated)
```bash
curl -X DELETE http://localhost:3000/api/tasks/1 \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 13. Get Task Statistics
```bash
curl -X GET http://localhost:3000/api/tasks/stats
```

### 14. Get User-Specific Statistics
```bash
curl -X GET http://localhost:3000/api/tasks/stats \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## Validation Tests

### 15. Test Empty Title (Should Fail)
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "",
    "description": "This should fail"
  }'
```

**Expected Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    }
  ]
}
```

### 16. Test Invalid Status (Should Fail)
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test task",
    "status": "invalid-status"
  }'
```

**Expected Response (400):**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "status",
      "message": "Status must be pending, in-progress, or completed"
    }
  ]
}
```

### 17. Test Invalid Email Format (Should Fail)
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "invalid-email",
    "password": "password123"
  }'
```

### 18. Test Short Password (Should Fail)
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "123"
  }'
```

## Error Handling Tests

### 19. Test Non-Existent Task
```bash
curl -X GET http://localhost:3000/api/tasks/99999
```

**Expected Response (404):**
```json
{
  "success": false,
  "message": "Task not found"
}
```

### 20. Test Invalid Token
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer invalid_token_here"
```

**Expected Response (401):**
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```

### 21. Test Protected Route Without Token
```bash
curl -X GET http://localhost:3000/api/auth/me
```

**Expected Response (401):**
```json
{
  "success": false,
  "message": "Authentication required"
}
```

## Health Check

### 22. API Health Check
```bash
curl -X GET http://localhost:3000/health
```

**Expected Response (200):**
```json
{
  "success": true,
  "message": "Task Manager API is running",
  "timestamp": "2024-01-31T10:00:00.000Z"
}
```

## Postman Collection

To import these requests into Postman:

1. Create a new collection named "Task Manager API"
2. Add environment variables:
   - `base_url`: http://localhost:3000/api
   - `token`: (will be set after login)
3. Create folders for Auth, Tasks, and Validation
4. Add the above requests to appropriate folders

### Setting Token Automatically in Postman

After login or register, add this to the "Tests" tab:
```javascript
if (pm.response.code === 200 || pm.response.code === 201) {
    const response = pm.response.json();
    if (response.data && response.data.token) {
        pm.environment.set("token", response.data.token);
    }
}
```

Then use `{{token}}` in Authorization header:
```
Authorization: Bearer {{token}}
```

## Response Status Codes

| Code | Meaning | Usage |
|------|---------|-------|
| 200 | OK | Successful GET, PUT, DELETE |
| 201 | Created | Successful POST (resource created) |
| 400 | Bad Request | Validation errors |
| 401 | Unauthorized | Authentication required/failed |
| 404 | Not Found | Resource doesn't exist |
| 500 | Internal Server Error | Server-side error |

## Notes

- Replace `YOUR_TOKEN_HERE` with actual JWT token from login/register response
- Replace task IDs (like `/tasks/1`) with actual task IDs from your database
- All timestamps are in ISO 8601 format (UTC)
- Status values must be exactly: `pending`, `in-progress`, or `completed`
