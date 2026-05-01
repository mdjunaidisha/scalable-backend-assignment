# Scalability Notes

This document outlines how the current architecture is structured for scale and the concrete steps to grow it further.

---

## Current Design Decisions

### 1. Layered Architecture
```
Routes → Controllers → Services → Prisma → PostgreSQL
```
- **Routes** — only wire middleware and call controllers
- **Controllers** — only handle HTTP (parse req, call service, return res)
- **Services** — all business logic lives here, no Express dependencies
- **Prisma** — ORM abstracts the database; swap to raw SQL or another DB with minimal changes

Adding a new domain (e.g. Comments, Products) means creating one file each in `controllers/`, `services/`, `validators/`, and `routes/v1/` — no changes to existing code.

### 2. API Versioning
All routes are under `/api/v1/`. When breaking changes are needed, `/api/v2/` can be added alongside v1 with zero disruption to existing clients.

### 3. Stateless Authentication
JWTs carry the user identity. No server-side session storage. Any number of server instances can verify tokens independently — a prerequisite for horizontal scaling.

### 4. Pagination on all list endpoints
Every list endpoint accepts `page` and `limit`, and returns `totalPages`, `hasNext`, `hasPrev`. The database never returns an unbounded result set.

### 5. Database indexing (via Prisma)
- `users.email` — unique index (fast login lookups)
- `tasks.userId` — implicit FK index (fast per-user task queries)
- Add `@@index([status, userId])` or `@@index([priority, userId])` in `schema.prisma` when query patterns demand it.

---

## Scaling Roadmap

### Horizontal Scaling (Stateless → Multi-Instance)

Because the API is stateless:

```
                     ┌─────────────────┐
                     │   Load Balancer │  (Nginx / AWS ALB)
                     └────────┬────────┘
              ┌───────────────┼───────────────┐
         ┌────▼────┐    ┌─────▼────┐    ┌────▼────┐
         │ API #1  │    │  API #2  │    │  API #3  │
         └────┬────┘    └─────┬────┘    └────┬────┘
              └───────────────┼───────────────┘
                         ┌────▼────┐
                         │Postgres │  (+ read replicas)
                         └─────────┘
```

Add as many API instances as needed. Use a connection pooler like **PgBouncer** or **Prisma Data Proxy** to avoid exhausting DB connections.

### Caching (Redis)

```
GET /tasks → check Redis → miss? → hit DB → cache for 60s
POST/PATCH/DELETE → invalidate cache key
```

Add `ioredis` and wrap the `taskService.getTasks` call:

```js
const cacheKey = `tasks:${userId}:${JSON.stringify(filters)}`;
const cached = await redis.get(cacheKey);
if (cached) return JSON.parse(cached);
const result = await prisma.task.findMany(...);
await redis.setex(cacheKey, 60, JSON.stringify(result));
```

Also use Redis for:
- **Rate-limit state** (replace in-memory store with `rate-limit-redis`)
- **Refresh token blocklist** (token revocation on logout)

### Background Jobs (Queue)

Heavy or async operations should leave the request path:

```
API → BullMQ (Redis) → Worker Process
```

Examples: email notifications on task assignment, bulk CSV export, report generation.

### Microservices Path

When individual domains reach independent scaling requirements, extract them:

| Service | Responsibility |
|---------|---------------|
| `auth-service` | Registration, login, token management |
| `task-service` | CRUD for tasks |
| `notification-service` | Email, push notifications |
| `admin-service` | User management, reporting |

Services communicate via:
- **REST** (sync, simple)
- **Message queue** like RabbitMQ or Kafka (async, decoupled)

An **API Gateway** (Kong, AWS API Gateway) handles routing, auth enforcement, and rate limiting at the edge.

### Docker Deployment

```yaml
# docker-compose.yml (development)
services:
  api:
    build: ./backend
    env_file: ./backend/.env
    depends_on: [db]
  db:
    image: postgres:16
    environment:
      POSTGRES_DB: scalable_db
  frontend:
    build: ./frontend
```

For production, build separate Docker images for `backend` and `frontend`, push to a container registry (ECR, Docker Hub), and deploy to:
- **AWS ECS / Fargate** — managed containers
- **Kubernetes** — for complex orchestration needs
- **Railway / Render** — for simpler PaaS deployments

### Database Scaling

| Stage | Solution |
|-------|---------|
| 0–100k rows | Single Postgres instance |
| 100k–10M rows | Add read replicas, proper indexes |
| 10M+ rows | Partitioning by `userId` or `createdAt` |
| Multi-region | CockroachDB or Postgres with streaming replication |

### Observability

- **Logging** — Winston (already in place); ship logs to Datadog or CloudWatch
- **Metrics** — add `prom-client` for Prometheus metrics on request rate, error rate, latency
- **Tracing** — OpenTelemetry for distributed traces across microservices
- **Alerting** — set up p95 latency and error rate alerts

---

## Summary

The current codebase is already structured for scale:

| Concern | Status |
|---------|--------|
| Stateless auth | Done (JWT) |
| API versioning | Done (/api/v1) |
| Pagination | Done (all list endpoints) |
| Input validation | Done (express-validator) |
| Error handling | Done (global handler) |
| Layered architecture | Done (controller/service separation) |
| Rate limiting | Done (helmet + express-rate-limit) |
| Caching | Ready to add (Redis) |
| Containerization | Ready to add (Dockerfile) |
| Horizontal scaling | Ready (stateless design) |
| Microservices | Ready (service layer extraction) |
