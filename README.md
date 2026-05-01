# Scalable REST API with Authentication & Role-Based Access

A production-ready REST API built with Node.js/Express and a React frontend, featuring JWT authentication, RBAC, CRUD operations, and Swagger documentation.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Node.js, Express.js |
| Database | PostgreSQL + Prisma ORM |
| Auth | JWT (access + refresh tokens) |
| Validation | express-validator |
| Docs | Swagger / OpenAPI 3.0 |
| Frontend | React 18, Vite, React Router |
| HTTP Client | Axios |
| Logging | Winston, Morgan |
| Security | Helmet, CORS, express-rate-limit |

---

## Project Structure

```
scalable-backend-assignment/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        # Database schema
│   │   └── seed.js              # Seed admin & demo users
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js      # Prisma client singleton
│   │   │   └── swagger.js       # OpenAPI spec config
│   │   ├── controllers/         # Request handlers
│   │   ├── middleware/
│   │   │   ├── auth.js          # JWT authenticate + authorize
│   │   │   ├── errorHandler.js  # Global error handler
│   │   │   ├── rateLimiter.js   # Global + auth rate limits
│   │   │   └── validate.js      # express-validator glue
│   │   ├── routes/v1/           # Versioned routes w/ Swagger JSDoc
│   │   ├── services/            # Business logic layer
│   │   ├── utils/
│   │   │   ├── jwt.js           # Token sign/verify helpers
│   │   │   ├── logger.js        # Winston logger
│   │   │   └── response.js      # Consistent JSON response helpers
│   │   └── validators/          # Input validation rule sets
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   ├── contexts/            # React Context (auth state)
│   │   ├── pages/               # Route-level page components
│   │   └── services/api.js      # Axios instance + API helpers
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── README.md
└── SCALABILITY.md
```

---

## Quick Start

### Prerequisites

- Node.js >= 18
- PostgreSQL database (or use a free cloud DB like [Neon](https://neon.tech) / [Supabase](https://supabase.com))

### 1. Clone & install

```bash
# Backend
cd backend
npm install

# Frontend (separate terminal)
cd frontend
npm install
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/scalable_db"
JWT_SECRET=change-me-to-a-long-random-string
JWT_REFRESH_SECRET=another-long-random-string
CORS_ORIGIN=http://localhost:5173
```

### 3. Set up the database

```bash
cd backend

# Generate Prisma client
npm run db:generate

# Run migrations (creates tables)
npm run db:migrate

# Seed demo users and tasks
npm run db:seed
```

### 4. Start both servers

```bash
# Backend (port 5000)
cd backend && npm run dev

# Frontend (port 5173)
cd frontend && npm run dev
```

### 5. Open in browser

- **Frontend UI**: http://localhost:5173
- **Swagger Docs**: http://localhost:5000/api-docs
- **API Health**: http://localhost:5000/api/v1/health

---

## Demo Accounts (after seeding)

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | Admin@123 |
| User | user@example.com | User@123 |

---

## API Endpoints

All endpoints are prefixed with `/api/v1`. Full interactive docs at `/api-docs`.

### Authentication

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/auth/register` | None | Register a new user |
| POST | `/auth/login` | None | Login, receive JWT + refresh token |
| POST | `/auth/refresh-token` | None | Get new access token |
| GET | `/auth/profile` | User | Get current user profile |
| PATCH | `/auth/profile` | User | Update name |
| POST | `/auth/change-password` | User | Change password |

### Tasks (CRUD)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/tasks` | User | List tasks (paginated, filterable) |
| POST | `/tasks` | User | Create a task |
| GET | `/tasks/stats` | User | Task statistics |
| GET | `/tasks/:id` | User | Get task by ID |
| PATCH | `/tasks/:id` | Owner/Admin | Update a task |
| DELETE | `/tasks/:id` | Owner/Admin | Delete a task |

### Admin (Admin role only)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/admin/stats` | Admin | System-wide statistics |
| GET | `/admin/users` | Admin | List all users |
| GET | `/admin/users/:id` | Admin | User details + tasks |
| PATCH | `/admin/users/:id/role` | Admin | Change user role |
| PATCH | `/admin/users/:id/toggle-status` | Admin | Activate/deactivate user |

### Query Parameters (GET /tasks)

| Param | Type | Description |
|-------|------|-------------|
| `page` | integer | Page number (default: 1) |
| `limit` | integer | Items per page (default: 10, max: 100) |
| `status` | string | Filter: PENDING, IN_PROGRESS, COMPLETED, CANCELLED |
| `priority` | string | Filter: LOW, MEDIUM, HIGH, URGENT |
| `sortBy` | string | Field to sort by (default: createdAt) |
| `sortOrder` | string | asc or desc (default: desc) |

---

## Database Schema

```
users
  id          cuid (PK)
  email       unique
  password    bcrypt hash
  name        string
  role        USER | ADMIN
  isActive    boolean
  createdAt   timestamp
  updatedAt   timestamp

tasks
  id          cuid (PK)
  title       string
  description string?
  status      PENDING | IN_PROGRESS | COMPLETED | CANCELLED
  priority    LOW | MEDIUM | HIGH | URGENT
  dueDate     timestamp?
  userId      FK → users.id (CASCADE DELETE)
  createdAt   timestamp
  updatedAt   timestamp
```

---

## Security Features

- **Password hashing** — bcrypt with 12 salt rounds
- **JWT access tokens** — short-lived (7d configurable)
- **Refresh tokens** — long-lived (30d) for seamless re-auth
- **Rate limiting** — global (100 req/15min) + auth routes (10 req/15min)
- **Helmet** — sets secure HTTP headers
- **CORS** — origin-restricted
- **Input validation** — all inputs validated and sanitized with express-validator
- **RBAC** — role-based route guards (USER vs ADMIN)
- **Prisma parameterized queries** — prevents SQL injection

---

## Frontend Features

- Register / Login with form validation and error display
- Auto token refresh via Axios interceptor
- Protected routes (redirect to login if not authenticated)
- Admin-only route guard
- Task CRUD with modal forms, filters, and pagination
- Dashboard with task statistics
- Profile management and password change
- Demo credential auto-fill buttons

---

## Running in Production

```bash
# Build frontend
cd frontend && npm run build

# Set NODE_ENV in backend .env
NODE_ENV=production

# Run migrations against production DB
cd backend && npm run db:migrate

# Start backend
npm start
```

Serve the `frontend/dist` folder with Nginx or any static host (Vercel, Netlify, etc.).
