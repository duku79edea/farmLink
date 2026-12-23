# FarmLink

FarmLink is a web application designed to help farmers in South Sudan access agricultural market information, including crop prices and planting advice.

The project is being developed with React, Node.js, Express, and PostgreSQL.

**Project status:** Backend implemented; frontend development is pending.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Backend Installation](#backend-installation)
- [Environment Configuration](#environment-configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [API Endpoints](#api-endpoints)
- [Authentication and Authorization](#authentication-and-authorization)
- [Database Structure](#database-structure)
- [Testing](#testing)
- [Health Check](#health-check)
- [Error Handling and Validation](#error-handling-and-validation)
- [Development Status](#development-status)
- [Security Notes](#security-notes)
- [License](#license)

## Project Overview

FarmLink aims to connect farmers with useful agricultural information by providing access to crop prices and planting advice.

The backend provides a RESTful API built with Express and PostgreSQL. It handles user authentication, authorization, agricultural data management, and price records.

## Features

- User registration and login.
- JWT-based authentication.
- Role-based access control for administrators and agents.
- Crop management.
- Town management.
- Market management.
- Crop price recording and retrieval.
- Crop price history.
- User-specific price records.
- Agricultural advice management.
- Request validation using Joi.
- PostgreSQL database integration.
- Database migrations.
- API documentation using Swagger.
- Automated API and database integration tests.
- Database health monitoring.

## Technology Stack

**Backend**
- Node.js
- Express.js
- PostgreSQL
- `pg` (node-postgres)
- JSON Web Tokens (`jsonwebtoken`)
- `bcryptjs`
- Joi

**Development and Testing**
- Jest
- Supertest
- Nodemon
- node-pg-migrate
- Swagger UI
- swagger-jsdoc
- dotenv

**Frontend (planned)**
- React

## Project Structure

```text
farmLink/
├── client/                 # Frontend (not yet implemented)
├── server/
│   ├── config/
│   │   └── db_connect.js
│   ├── controllers/
│   │   ├── adviceController.js
│   │   ├── authController.js
│   │   ├── cropController.js
│   │   ├── marketController.js
│   │   ├── priceController.js
│   │   ├── townController.js
│   │   └── userController.js
│   ├── docs/
│   │   └── swagger.js
│   ├── middlewares/
│   │   ├── auth.js
│   │   ├── error_handlers.js
│   │   ├── not_found.js
│   │   ├── requireRole.js
│   │   └── validation_handler.js
│   ├── migrations/
│   ├── models/
│   │   ├── adviceModel.js
│   │   ├── cropModel.js
│   │   ├── marketModel.js
│   │   ├── priceModel.js
│   │   ├── townModel.js
│   │   └── userModel.js
│   ├── routes/
│   │   ├── adviceRoute.js
│   │   ├── authRoute.js
│   │   ├── cropRoute.js
│   │   ├── marketRoute.js
│   │   ├── priceRoute.js
│   │   ├── townRoute.js
│   │   └── userRoute.js
│   ├── scripts/
│   │   └── createAdmin.js
│   ├── tests/
│   ├── utils/
│   │   └── parseId.js
│   ├── validators/
│   ├── .env.example
│   ├── migrate-test.js
│   ├── server.js
│   ├── app.js
│   └── package.json
├── .gitignore
└── README.md
```

## Prerequisites

Before installing the backend, ensure you have:

- Node.js installed.
- npm installed.
- PostgreSQL installed and running.
- Git installed.

## Backend Installation

Clone the repository:

```bash
git clone <repository-url>
```

Navigate to the backend directory:

```bash
cd farmLink/server
```

Install dependencies:

```bash
npm install
```

## Environment Configuration

Create your local environment file:

```bash
cp .env.example .env
```

Configure the following environment variables in `.env`:

```env
PORT=4040

DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=your_actual_password
DB_DATABASE=your_database_name
DB_PORT=5432

CLIENT_URL=http://localhost:5173

JWT_SECRET=use-a-long-random-string-here
```

Replace the example database credentials and JWT secret with your own values.

The JWT secret must contain at least 32 characters.

Do not commit your `.env` file.

## Database Setup

Create a PostgreSQL database for the application.

For example:

```sql
CREATE DATABASE farmlink;
```

The backend uses `node-pg-migrate` to manage database schema changes.

The migration files are located in:

```text
server/migrations/
```

Available migration commands:

```bash
npm run migrate:create
npm run migrate:up
npm run migrate:down
```

Ensure the migration CLI is configured to connect to the intended database before running the migration commands.

### Test Database

The automated integration tests use a separate test database.

The test migration script loads `.env.test` and checks that:

- `NODE_ENV` is set to `test`.
- `DB_DATABASE` is exactly `farmlink_test`.

Create the test database:

```sql
CREATE DATABASE farmlink_test;
```

Run the test database migrations:

```bash
npm run migrate:test
```

Keep `.env.test` private and never commit it.

## Creating an Administrator

The backend includes a script for creating an administrator account.

From the `server` directory, run:

```bash
node scripts/createAdmin.js "Admin Name" "+211XXXXXXXXX" "your-strong-password"
```

The password must contain at least eight characters.

Use a secure password and avoid exposing real credentials in shared terminals, screenshots, or shell history.

## Running the Application

### Development

Start the development server:

```bash
npm run dev
```

Nodemon automatically restarts the server when changes are detected.

### Production

Start the application using:

```bash
npm start
```

The server uses the `PORT` environment variable. The example configuration uses port `4040`; if `PORT` is not set, the server falls back to `3000`.

## API Documentation

FarmLink uses Swagger to document its REST API.

After starting the backend, open:

**Swagger UI**

```text
http://localhost:4040/api-docs/
```

**OpenAPI JSON**

```text
http://localhost:4040/api-docs.json
```

The documentation describes available endpoints and their operations.

## API Endpoints

All API endpoints use the `/api` prefix.

| Resource | Endpoint | Supported operations |
|---|---|---|
| Health | `/api/health` | GET |
| Authentication | `/api/auth/login` | POST |
| Users | `/api/users` | GET, POST |
| User | `/api/users/:id` | PATCH |
| Towns | `/api/towns` | GET, POST |
| Town | `/api/towns/:id` | PUT |
| Markets | `/api/markets` | GET, POST |
| Market | `/api/markets/:id` | PUT |
| Crops | `/api/crops` | GET, POST |
| Crop | `/api/crops/:id` | GET, PUT |
| Prices | `/api/prices` | GET, POST |
| Price history | `/api/prices/history` | GET |
| User prices | `/api/prices/mine` | GET |
| Individual price | `/api/prices/:id` | GET, PUT, DELETE |
| Advice | `/api/advice` | POST |
| Individual advice | `/api/advice/:id` | GET, PUT, DELETE |

### Price Query Parameters

The price endpoints support filtering and pagination.

- `GET /api/prices` supports town, crop, and page filters.
- `GET /api/prices/history` requires a crop filter and supports an optional market filter and pagination.
- `GET /api/prices/mine` retrieves the authenticated user's price records and supports pagination.

Refer to Swagger documentation for the available request parameters and response formats.

**Note:** For advice, `GET /api/advice/:id` uses a crop ID, while PUT and DELETE use an advice record ID.

## Authentication and Authorization

FarmLink uses JSON Web Tokens (JWT) to authenticate users.

Users authenticate through:

```text
POST /api/auth/login
```

After successful login, the API returns an authentication token.

For protected endpoints, include the token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### User Roles

The backend supports two roles:

- **Admin:** Has administrative permissions for managing users and agricultural information.
- **Agent:** Can access protected price-recording operations.

Administrative permissions are enforced through role-based middleware.

Public endpoints include health checks, login, and selected read operations. Protected endpoints require authentication and, where applicable, the appropriate role.

## Database Structure

The PostgreSQL database contains the following main tables:

| Table | Purpose |
|---|---|
| `users` | Stores user accounts, roles, and account status |
| `towns` | Stores town and state information |
| `markets` | Stores markets associated with towns |
| `crops` | Stores crop names and measurement units |
| `prices` | Stores crop prices recorded at markets |
| `advice` | Stores agricultural advice associated with crops |

### Database Relationships

- A market belongs to a town.
- A price belongs to a market and a crop.
- A price record is associated with the user who recorded it.
- Agricultural advice is associated with a crop and its author.

The database uses foreign keys, unique constraints, and validation constraints to maintain data integrity.

## Testing

The backend uses Jest and Supertest for automated testing.

Run all tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

Run the database model integration tests:

```bash
npx jest tests/models.integration.test.js --runInBand
```

The test suite covers API routes, authentication, validation, error handling, and database model operations.

### Test Environment

Tests use:

```text
server/.env.test
```

The test environment is configured through:

```text
server/tests/setupEnv.js
```

Use a dedicated test database. Never run integration tests against a production database.

## Health Check

The backend provides a health-check endpoint:

```http
GET /api/health
```

Example:

```bash
curl http://localhost:4040/api/health
```

The endpoint checks database connectivity and returns application status, database connection status, timestamp, and uptime.

A successful response indicates that the application and database are available.

If the database connection fails, the endpoint returns HTTP `503 Service Unavailable`.

## Error Handling and Validation

The backend uses centralized middleware for:

- Handling requests to undefined routes.
- Processing application errors.
- Validating incoming request data.
- Authenticating users.
- Enforcing role-based permissions.

Joi is used to validate request data before it reaches the relevant controllers.

## Development Status

### Completed

- Backend application setup.
- PostgreSQL database integration.
- Database migrations.
- User authentication with JWT.
- Password hashing.
- Role-based authorization.
- Crop, town, and market management.
- Price recording and retrieval.
- Price history.
- Agricultural advice management.
- Request validation.
- Centralized error handling.
- Swagger API documentation.
- Automated testing.

### Planned

- React frontend implementation.
- Frontend-to-backend integration.
- Farmer-facing user interface.
- Improved agricultural information features.
- Additional application features as development progresses.

## Security Notes

- Never commit `.env` or `.env.test`.
- Never expose database credentials or JWT secrets.
- Use strong passwords and a secure JWT secret.
- Keep dependencies updated.
- Use a separate database for automated tests.
- Protect administrative endpoints with authentication and role-based authorization.
- Avoid exposing sensitive information in error responses.

## License

This project is licensed under the ISC License.
