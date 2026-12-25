# Angular Lab server

Spring Boot API for accounts, learning progress and the learner's code project. Java 25, Spring Boot 4.2, PostgreSQL 18.

## What it does

- Email and password accounts. Passwords are hashed with bcrypt.
- Login is an `al_session` cookie (HttpOnly, SameSite=Lax). Sessions are stored in Postgres, so they survive restarts.
- CSRF protection with an `XSRF-TOKEN` cookie that Angular's `HttpClient` echoes back as `X-XSRF-TOKEN`.
- Progress API for sections, topic completion, quiz attempts and bookmarks. Every write is idempotent, and every query is scoped to the logged-in user, which comes from the session and never from the request.
- Workspace API (`GET` and `PUT /api/workspace`) keeps the learner's code project and finished Build it tasks in the account. The project is saved whole and guarded by a revision: a save made from an out-of-date revision gets `409` with the current project and writes nothing, so one device never overwrites another. Finished tasks are merged even then, because they only grow.
- `POST /api/progress/merge` folds a browser's `localStorage` progress into the account. It only moves state forward (earliest completion, highest score, union of sections), so running it twice changes nothing.

## Run locally

You need a JDK 25 and Docker.

```bash
docker compose up -d --wait   # Postgres 18 on 127.0.0.1:5432
./mvnw spring-boot:run        # API on http://localhost:8080
```

The defaults in `application.properties` match `compose.yaml`. They are for local development only.

## Test

```bash
./mvnw test
```

The tests start a real server and a throwaway Postgres 18 with Testcontainers (Docker must be running). They use a cookie jar and the CSRF handshake like a browser does.

## Configuration

All settings come from environment variables. Nothing secret is stored in the repository.

| Variable | Meaning | Default (local only) |
|---|---|---|
| `DATABASE_URL` | JDBC URL, e.g. `jdbc:postgresql://HOST/DB?sslmode=require` | `jdbc:postgresql://localhost:5432/angularlab` |
| `DATABASE_USER` | Database user | `angularlab` |
| `DATABASE_PASSWORD` | Database password | `angularlab-dev` |
| `FRONTEND_ORIGIN` | The one origin allowed by CORS | `http://localhost:4200` |
| `COOKIE_SECURE` | The session cookie is sent over HTTPS only. On by default so production cannot forget it; set `false` only for plain-HTTP local runs in a browser that refuses Secure cookies on `localhost` | `true` |
| `PORT` | HTTP port | `8080` |

Optional sign-in limits (each counted in a 15-minute window, `app.rate-limit.window`): `app.rate-limit.login-failures-per-email` (5), `app.rate-limit.login-failures-per-ip` (20) and `app.rate-limit.registrations-per-ip` (10). Past a limit the API answers 429 with a `Retry-After` header.

## Deploy

Build the image from `Dockerfile` (any host that runs Docker works):

```bash
docker build -t angular-lab-server .
```

Render: create a Web Service from this repository, set the root directory to `server`, choose the Docker runtime (Dockerfile path `server/Dockerfile`, build context `server/`), set the health check path to `/actuator/health/liveness` (it answers without opening a database connection, so a slow or sleeping Neon never makes Render restart the server), and set the variables above. Pick the same region as the database. Use a managed Postgres such as Neon for `DATABASE_*`. Neon gives a `postgres://user:password@host/db` string; split it into the three JDBC variables. Leave `COOKIE_SECURE` unset (it defaults to `true`) and set `FRONTEND_ORIGIN` to the Vercel URL.

The browser must reach the API through the frontend's own domain so the cookies are first-party. Add a rewrite on the frontend host (`/api/*` to this server) instead of calling the server's domain directly.

Flyway runs the migrations in `src/main/resources/db/migration` on startup. Change the schema by adding a new `V<n>__name.sql`; never edit one that has been applied.

## Known limits

- The sign-in limits live in memory: they reset when the server restarts and do not add up across several instances. The per-address limit trusts the first `X-Forwarded-For` entry, which a caller that reaches the server directly can fake; the per-email limit still holds.
- On the free Render plan the server sleeps after about 15 minutes idle and takes up to a minute to wake. Do not keep it awake with pings: its health check touches the database, so Neon would never suspend and would use up the free compute hours.
- Registration tells a caller whether an email is taken (409). It is the usual trade-off for a clear sign-up form.
- No email verification or password reset yet.
