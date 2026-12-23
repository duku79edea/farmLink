# FarmLink

FarmLink is a project aimed at helping farmers in South Sudan access agricultural market information, including crop prices and planting advice.

**Current development status:** Backend API implemented. Frontend development is pending.

## Backend Overview

The FarmLink backend provides a RESTful API built with Node.js, Express, and PostgreSQL.

It supports user authentication, role-based access control, crop and market management, price reporting, and agricultural advice.

### Technologies Used

- **Node.js** – JavaScript runtime.
- **Express.js** – REST API framework.
- **PostgreSQL** – Relational database.
- **node-postgres (pg)** – PostgreSQL database connectivity.
- **JSON Web Tokens (JWT)** – User authentication.
- **bcryptjs** – Password hashing.
- **Joi** – Request validation.
- **Jest** – Automated testing.
- **Supertest** – HTTP endpoint testing.
- **node-pg-migrate** – Database migrations.
- **Swagger** – API documentation.

## Backend Features

- User login using phone number and password.
- JWT-based authentication.
- Role-based access control for administrators and agents.
- Crop management.
- Town and market management.
- Crop price submission and retrieval.
- Price history and pagination.
- Agricultural advice management.
- API and database health monitoring.
- Request validation and centralized error handling.

## Project Structure

```text
server/
├── config/              # Database configuration
├── controllers/         # Request handling logic
├── docs/                # Swagger configuration
├── middlewares/         # Authentication, authorization and errors
├── migrations/          # Database migrations
├── models/              # Database queries
├── routes/              # API route definitions
├── scripts/             # Administrative scripts
├── tests/               # Automated tests
├── utils/               # Shared utility functions
├── validators/          # Joi validation schemas
├── .env.example         # Environment variable template
├── app.js               # Express application configuration
├── server.js            # Server startup and shutdown
├── migrate-test.js      # Test database migration script
├── package.json
└── package-lock.json
```

## Prerequisites

Before setting up the backend, install:

- Node.js and npm.
- PostgreSQL.
- Git.

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/duku79edea/farmLink.git
cd farmLink/server
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a local environment file from the example:

```bash
cp .env.example .env
```

Update `.env` with your PostgreSQL credentials and application settings.

Example:

```env
PORT=4040

DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_database_password
DB_DATABASE=farmlink
DB_PORT=5432

CLIENT_URL=http://localhost:5173

JWT_SECRET=replace_with_a_secure_random_secret_of_at_least_32_characters
```

**Important:**

- Use a strong, randomly generated JWT secret of at least 32 characters.
- Replace the database credentials with your own.
- Never commit `.env` or expose database credentials and JWT