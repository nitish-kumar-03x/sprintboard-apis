# Sprintboard APIs

A production-ready backend API for a project and task management platform (**Sprintboard**). Built with **Node.js, Express, MySQL, Redis, and BullMQ**, featuring RBAC, Joi request validation, Redis-backed OTP & JWT `jti` blacklisting, decoupled background email workers with MySQL job audit logs, structured Pino logging, and Swagger OpenAPI docs.

## Architecture

```mermaid
flowchart LR
    Client([Client / Frontend]) -->|HTTP + Bearer JWT| API[Express API Server]
    API -->|Queries & Transactions| MySQL[(MySQL 8.0)]
    API -->|Cache, OTP & Blacklist| Redis[(Redis 7)]
    API -->|Enqueue Email Jobs| Redis
    Redis -->|Consume Jobs| Worker[BullMQ Worker Process]
    Worker -->|Send Emails| SMTP[Gmail SMTP]
    Worker -->|Audit Status| MySQL
```

## Tech Stack

- **Runtime & Framework:** Node.js (v22+), Express.js
- **Database:** MySQL 8.0 (`mysql2` connection pool + ACID transactions + composite indexes)
- **Caching & Queue:** Redis (`ioredis`), BullMQ (separate worker process + retry backoff + `WorkerLogs`)
- **Security & Validation:** `helmet`, `cors`, `express-rate-limit`, `joi`, `bcryptjs`, JWT (`jti` revocation)
- **Logging & Monitoring:** `pino`, `pino-http` (`X-Request-Id` tracing), `/health` endpoint
- **File Uploads & AI:** Multer, Cloudinary, Google Gemini AI
- **Code Quality & DevOps:** Prettier, Docker Compose
- **Documentation:** Swagger UI

## Prerequisites

- **Docker Desktop** (recommended for instant MySQL + Redis setup) **OR** local MySQL 8 & Redis 7
- **Node.js** v22+
- **Cloudinary**, **Gmail App Password**, and **Gemini API Key** (for uploads, email, and AI routes)

## Quick Start (Docker Compose)

1. **Clone the repository**
   ```bash
   git clone https://github.com/nitish-kumar-03x/sprintboard-apis.git
   cd sprintboard-apis
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Copy `.env.example` to `.env` and fill in your credentials (`DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, etc.).

4. **Start everything with Docker (`mysql`, `redis`, `api`, `worker`)**
   ```bash
   docker compose up -d
   ```
   *Or run only MySQL & Redis in Docker and start Node.js locally:*
   ```bash
   docker compose up -d mysql redis
   npm run dev          # Terminal 1: HTTP API server
   npm run worker:dev   # Terminal 2: BullMQ email worker
   ```

## Code Quality

```bash
# Check Prettier formatting
npm run format:check
```

## API Endpoints & Documentation

Interactive Swagger UI is available at:
**`http://localhost:8000/docs`** *(Live Demo: add deployed `/docs` URL here)*

### Summary of available routes:

#### Health
- **GET** `/health` - Check API, MySQL, and Redis status (`200` healthy / `503` degraded)

#### Auth
- **POST** `/api/public/auth/register` - Register a new user (supports avatar upload)
- **POST** `/api/public/auth/login` - Login and receive a JWT
- **POST** `/api/public/auth/logout` - Logout and blacklist current JWT (`jti`) in Redis
- **POST** `/api/public/auth/forgot-password` - Request a 6-digit OTP (rate limited)
- **POST** `/api/public/auth/reset-password` - Reset password using email, OTP, and new password

#### Users
- **GET** `/api/private/users/me` - Get the current logged-in user's profile
- **PUT** `/api/private/users/me` - Edit user profile (name, avatar)
- **GET** `/api/private/users/all-users` - Get a list of all users
- **PUT** `/api/private/users/theme` - Update user theme preference (`light` / `dark`)

#### Tasks
- **POST** `/api/private/tasks` - Create a new task *(Manager only)*
- **GET** `/api/private/tasks` - Get a paginated and filterable list of tasks
- **GET** `/api/private/tasks/:id` - Get details & comments of a specific task
- **PUT** `/api/private/tasks/update/:id` - Update task details, priority, assignee, status, and progress *(Manager only)*
- **DELETE** `/api/private/tasks/:id` - Soft-delete a task *(Manager only)*
- **POST** `/api/private/tasks/comments` - Add a comment to a task

#### Projects
- **POST** `/api/private/projects/add` - Create a new project *(Manager only)*
- **GET** `/api/private/projects` - Get all projects
- **GET** `/api/private/projects/:id` - Get a specific project by ID
- **PUT** `/api/private/projects/:id` - Update a project *(Manager only)*
- **DELETE** `/api/private/projects/:id` - Delete a project and related tasks/comments atomically *(Manager only)*

#### Dashboard
- **GET** `/api/private/dashboard` - Get dashboard statistics (Redis cached with write invalidation)

#### AI
- **POST** `/api/private/ai/improve-description` - Uses Gemini AI to improve task/project descriptions
- **POST** `/api/private/ai/speech-to-text` - Converts spoken audio into text using Gemini AI
