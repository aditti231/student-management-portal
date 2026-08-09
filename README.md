# Student Management Web Portal

A full-stack web application for managing student records and course
enrollment, with end-to-end CRUD operations exposed through a REST API.

**Stack:** HTML, CSS, JavaScript (vanilla) &middot; Node.js &middot; Express
&middot; MongoDB (Mongoose) &middot; Git

## Features

- **Students** — create, search, filter by status, edit, and delete student
  records.
- **Courses** — maintain a course catalog with department, credits, and
  capacity.
- **Enrollments** — enroll a student in a course for a given semester,
  enforce course capacity, prevent duplicate enrollment, and record grades.
- REST API for all three resources (`/api/students`, `/api/courses`,
  `/api/enrollments`) with standard CRUD verbs.
- MongoDB schema with indexes on the fields that are actually queried
  (student name/status, course department, and a unique compound index on
  `student + course + semester`) to keep lookups fast and prevent duplicate
  enrollments at the database level.

## Project structure

```
student-management-portal/
├── backend/
│   ├── config/db.js          # Mongo connection
│   ├── models/                # Mongoose schemas (Student, Course, Enrollment)
│   ├── routes/                # Express routers (REST endpoints)
│   ├── server.js              # App entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── css/style.css
│   └── js/app.js              # Calls the REST API, renders the UI
└── README.md
```

## Getting started

### 1. Prerequisites
- Node.js 18+
- A running MongoDB instance (local install, or a free MongoDB Atlas cluster)

### 2. Install dependencies
```bash
cd backend
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
# edit .env if your MongoDB URI is different from the default
```

### 4. Run the server
```bash
npm start
# or, for auto-reload during development:
npm run dev
```

The app serves both the API and the static frontend from the same server —
open **http://localhost:5000** in your browser.

## REST API reference

| Method | Endpoint              | Description                          |
|--------|------------------------|---------------------------------------|
| GET    | /api/students          | List students (`?search=`, `?status=`) |
| GET    | /api/students/:id      | Get one student                       |
| POST   | /api/students          | Create a student                      |
| PUT    | /api/students/:id      | Update a student                      |
| DELETE | /api/students/:id      | Delete a student (+ their enrollments)|
| GET    | /api/courses           | List courses (`?department=`)         |
| POST   | /api/courses           | Create a course                       |
| PUT    | /api/courses/:id       | Update a course                       |
| DELETE | /api/courses/:id       | Delete a course (+ its enrollments)   |
| GET    | /api/enrollments       | List enrollments (`?student=`, `?course=`) |
| POST   | /api/enrollments       | Enroll a student in a course          |
| PUT    | /api/enrollments/:id   | Update an enrollment (e.g. grade)     |
| DELETE | /api/enrollments/:id   | Withdraw an enrollment                |

## Git workflow

This repo is set up for a feature-branch workflow:

```bash
git checkout -b feature/<name>
# make changes
git add .
git commit -m "Add <feature>"
git checkout main
git merge feature/<name>
```

Suggested branches to recreate the original history: `feature/student-crud`,
`feature/course-crud`, `feature/enrollment-api`, `feature/frontend-ui`.
