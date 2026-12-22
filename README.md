# Sprintboard APIs

Backend REST API for **Sprintboard**, a project and task management app. Built with Node.js, Express, MySQL, Redis, and BullMQ.

## Architecture

```mermaid
flowchart LR
    Client([Client / Frontend]) -->|HTTP + Bearer JWT| API[Express API Server]
    API -->|Queries & Transactions| MySQL[(MySQL 8.0)]
    API -->|Cache, OTP & Logout Blacklist| Redis[(Redis 7)]
    API -->|Add Email Jobs| Redis
    Redis -->|Run Jobs| Worker[BullMQ Worker Process]
    Worker -->|Send Emails| SMTP[Gmail SMTP]
    Worker -->|Save Job Logs| MySQL
```

## Tech Stack

- **Backend:** Node.js (v22+), Express (`express`)
- **Database:** MySQL 8.0 (`mysql2` connection pool, SQL queries, transactions)
- **Cache & Queue:** Redis 7 (`ioredis` for dashboard cache, OTPs, and logout blacklist), BullMQ (`bullmq` background email worker + `WorkerLogs` table in MySQL)
- **Email:** Nodemailer (`nodemailer` with Gmail SMTP)
- **Auth & Security:** `jsonwebtoken`, `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **Validation:** `joi`
- **File Uploads:** `multer`, `cloudinary`
- **AI Features:** Google Gemini (`@google/generative-ai`)
- **Logging:** `pino`, `pino-http` (logs to console and `logs/app.log` with `X-Request-Id`)
- **API Docs:** `swagger-jsdoc`, `swagger-ui-express`
- **Dev & DevOps:** Docker Compose, `nodemon`, `prettier`

## Folder Structure

```text
src/
├── app/                # HTTP API server
│   ├── server.js       # Starts Express, connects MySQL/Redis, handles shutdown
│   ├── app.js          # Middleware setup and route registration
│   ├── routes/         # API endpoints and Swagger docs
│   ├── controllers/    # Reads requests and sends responses
│   ├── services/       # Business logic and database queries
│   ├── middlewares/    # Auth, roles, rate limit, upload, validation
│   └── validators/     # Joi schemas for request validation
├── worker/             # Background worker process
│   ├── worker.js       # Starts BullMQ workers and handles shutdown
│   ├── workers/        # Queue consumers (emailWorker.js)
│   └── logs/           # Saves worker job status to MySQL (workerLogService.js)
└── shared/             # Code shared by API and worker
    ├── config/         # MySQL, Redis, Cloudinary, Swagger configs
    ├── queues/         # BullMQ email queue helpers
    └── utils/          # Logger, response helper, error handler, CustomError
```

## Prerequisites

- **Docker Desktop** (for MySQL and Redis) or local MySQL 8.0 & Redis 7
- **Node.js** v22+
- **Cloudinary**, **Gmail App Password**, and **Gemini API Key**

## Quick Start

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
   Copy `.env.example` to `.env` and fill in your values (`DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `MANAGER_SIGNUP_CODE`, etc.).

4. **Start with Docker (`mysql`, `redis`, `api`, `worker`)**
   ```bash
   docker compose up -d
   ```

   *Or run only MySQL & Redis in Docker and start Node.js locally:*
   ```bash
   docker compose up -d mysql redis
   npm run dev          # Terminal 1: API server
   npm run worker:dev   # Terminal 2: Background email worker
   ```

## Scripts

```bash
npm start            # Start API server
npm run dev          # Start API server with nodemon
npm run worker       # Start background worker
npm run worker:dev   # Start background worker with nodemon
npm run format       # Format files with Prettier
npm run format:check # Check Prettier formatting
```

## API Endpoints & Docs

Open Swagger UI at: **`http://localhost:8000/docs`**

### Health
- **GET** `/health` - Check API, MySQL, and Redis status (`200` if up, `503` if down)

### Auth
- **POST** `/api/public/auth/register` - Register a user (supports avatar upload; `manager` role needs `managerCode` matching `MANAGER_SIGNUP_CODE`)
- **POST** `/api/public/auth/login` - Log in and get a JWT token
- **POST** `/api/public/auth/logout` - Log out and block the current token in Redis
- **POST** `/api/public/auth/forgot-password` - Send a 6-digit password reset OTP (rate limited)
- **POST** `/api/public/auth/reset-password` - Reset password with email, OTP, and new password

### Users
- **GET** `/api/private/users/me` - Get logged-in user profile
- **PUT** `/api/private/users/me` - Update profile (name and avatar)
- **GET** `/api/private/users/all-users` - Get all users
- **PUT** `/api/private/users/theme` - Update theme (`light` or `dark`)

### Projects
- **POST** `/api/private/projects/add` - Create a project *(Manager only)*
- **GET** `/api/private/projects` - Get all projects
- **GET** `/api/private/projects/:id` - Get a project by ID
- **PUT** `/api/private/projects/:id` - Update a project *(Manager only)*
- **DELETE** `/api/private/projects/:id` - Delete a project and its tasks/comments *(Manager only)*

### Tasks
- **POST** `/api/private/tasks` - Create a task *(Manager only)*
- **GET** `/api/private/tasks` - Get tasks with filters and pagination
- **GET** `/api/private/tasks/:id` - Get a task and its comments
- **PUT** `/api/private/tasks/update/:id` - Update a task *(Manager only)*
- **DELETE** `/api/private/tasks/:id` - Soft-delete a task *(Manager only)*
- **POST** `/api/private/tasks/comments` - Add a comment to a task

### Dashboard
- **GET** `/api/private/dashboard` - Get dashboard task summary (cached in Redis for 60s)

### AI
- **POST** `/api/private/ai/improve-description` - Improve a title/description using Gemini AI
- **POST** `/api/private/ai/speech-to-text` - Convert audio speech to text using Gemini AI
