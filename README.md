# CourseMaster Backend

This is the backend API for CourseMaster, a full-featured EdTech platform built with Node.js, Express, and MongoDB.

Live Demo: https://backend-ecru-three-41.vercel.app/

## Features

- User authentication (students and admins)
- Course management (CRUD operations)
- Enrollment system with batch support
- Progress tracking
- Assignment and quiz submission
- Admin dashboard functionality

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new student
- `POST /api/auth/login` - Login as student
- `POST /api/auth/admin/login` - Login as admin

### Courses
- `GET /api/courses` - Get all courses (with filters)
- `GET /api/courses/:id` - Get course by ID
- `POST /api/courses` - Create a new course (admin only)
- `PUT /api/courses/:id` - Update a course (admin only)
- `DELETE /api/courses/:id` - Delete a course (admin only)
- `POST /api/courses/:id/enroll` - Enroll in a course
- `GET /api/courses/me/enrolled` - Get enrolled courses for current user

### Course Progress
- `PUT /api/courses/:courseId/lectures/:lectureId/complete` - Mark lecture as completed

### Assignments & Quizzes
- `POST /api/courses/:courseId/modules/:moduleId/assignment` - Submit assignment
- `POST /api/courses/:courseId/modules/:moduleId/quiz` - Submit quiz

### Admin Features
- `GET /api/courses/:courseId/students` - Get enrolled students for a course
- `GET /api/courses/:courseId/assignments` - Get submitted assignments for a course
- `GET /api/courses/:courseId/quizzes` - Get submitted quizzes for a course
- `GET /api/courses/:courseId/batches` - Get batches for a course

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
```

## Installation

1. Clone the repository
2. Navigate to the backend directory:
   ```
   cd coursemaster/backend
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Create a `.env` file with your configuration
5. Start the development server:
   ```
   npm run dev
   ```

## Deployment

This backend is configured for deployment on Vercel. The `vercel.json` file contains the necessary configuration.

## Database Schema

### User
- name (String)
- email (String, unique)
- password (String)
- role (String: 'student' or 'admin')

### Course
- title (String)
- description (String)
- thumbnail (String)
- price (Number)
- rating (Number)
- students (Number)
- duration (String)
- level (String)
- category (String)
- instructor (Object)
- prerequisites (Array)
- lectures (Array)
- batches (Array)
- assignmentQuestions (Array)
- quizQuestions (Array)

### Enrollment
- userId (ObjectId)
- courseId (ObjectId)
- completedLectures (Array)
- progress (Number)

### Assignment
- courseId (ObjectId)
- moduleId (ObjectId)
- userId (ObjectId)
- answer (String)

### Quiz
- courseId (ObjectId)
- moduleId (ObjectId)
- userId (ObjectId)
- answers (Object)
- score (Number)

## Contributing

This project is part of a larger EdTech platform. Contributions should maintain consistency with the existing codebase structure and follow the established patterns.