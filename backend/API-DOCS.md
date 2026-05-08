# API Documentation

## Base URL
`/api/v1`

## Authentication (`/auth`)

### Register
`POST /auth/register`
Registers a new user.
- **Body**: 
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "role": "User" // Optional, 'User' or 'Admin'
  }
  ```
- **Response**: `201 Created`

### Login
`POST /auth/login`
Authenticates a user and returns a JWT.
- **Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response**: `200 OK` (returns JWT token and user info)

---

## Tasks (`/tasks`)

> **Note**: All `/tasks` endpoints require a valid JWT token passed in the `Authorization` header as `Bearer <token>`.

### Get All Tasks
`GET /tasks`
- **Users**: Returns tasks created by the authenticated user.
- **Admins**: Returns all tasks in the system.
- **Response**: `200 OK` (Array of tasks)

### Create a Task
`POST /tasks`
- **Body**:
  ```json
  {
    "title": "Task title",
    "description": "Task description",
    "status": "PENDING"
  }
  ```
- **Response**: `201 Created`

### Update a Task
`PUT /tasks/:id`
- **Body**: Fields to update (title, description, status).
- **Users**: Can only update their own tasks.
- **Admins**: Can update any task.
- **Response**: `200 OK`

### Delete a Task
`DELETE /tasks/:id`
- **Users**: Can only delete their own tasks.
- **Admins**: Can delete any task.
- **Response**: `204 No Content`
