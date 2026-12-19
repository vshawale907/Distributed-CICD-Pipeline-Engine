# ⚡ CI/CD Engine

A self-hosted, distributed CI/CD pipeline engine. Push to GitHub → pipeline runs inside isolated Docker containers → logs stream live to the dashboard.

> Built to demonstrate distributed systems, real-time communication, Docker-based execution, and production-grade backend architecture.

---

### 📘 Technical Documentation & Guides
- **[CI/CD Engineer Interview Guide & User Manual](docs/interview-guide.md)**: Architectural deep-dive, system design Q&As, GitHub OAuth details, and usage manual.
- **[Deployment Guide](docs/deploy.md)**: VPS & GCP Production Deployment Guides.

---

## 🎯 Why This Project Stands Out (For Recruiters & Engineers)

Most portfolio CI/CD projects simply call an existing cloud API (like GitHub Actions). **This project builds the pipeline engine itself from scratch.**

It solves real distributed systems challenges:
- **Non-blocking Execution:** The Express server never blocks on Docker execution.
- **Cross-process Streaming:** Log lines cross three process boundaries in real time (`Docker` → `Worker` → `Redis Pub/Sub` → `Server` → `WebSocket` → `Browser`).
- **Resiliency:** A worker crash doesn't lose a run. Stuck jobs are automatically recovered and retried via a Redis-backed queue.
- **Security layered correctly:** HMAC-SHA256 for GitHub webhooks (preventing unauthorized triggers), stateless JWTs for API access, RBAC for authorization, and timing-safe comparisons.

---

## 🚀 How to Use (Quickstart for Users)

If the system is already deployed, using it for your own GitHub repositories is incredibly easy:

### Step 1: Create an Account
1. Go to the deployed frontend URL.
2. Sign up for a new account. You will automatically receive `admin` access.

### Step 2: Add Pipeline Config to Your Repo
In the root of your GitHub repository, create a file named `.pipeline.json` (or `.pipeline.yml`):

```json
{
  "name": "My Node App Pipeline",
  "steps": [
    {
      "name": "Install Dependencies",
      "command": "npm install",
      "image": "node:20-alpine"
    },
    {
      "name": "Run Tests",
      "command": "npm test",
      "image": "node:20-alpine"
    }
  ]
}
```
Commit and push this file to your repository.

### Step 3: Configure GitHub Webhook
1. Go to your GitHub repository → **Settings** → **Webhooks** → **Add webhook**.
2. **Payload URL:** `https://<YOUR-CICD-DOMAIN>/webhook/github`
3. **Content type:** `application/json`
4. **Secret:** Provide the `GITHUB_WEBHOOK_SECRET` provided by the platform admin.
5. **Events:** Select "Just the push event".
6. Click **Add webhook**.

### Step 4: Watch It Run
Now, every time you push code to GitHub:
1. The engine automatically clones your repository.
2. It parses your `.pipeline.json`.
3. It spins up a clean Docker container (`node:20-alpine`) for each step.
4. You can open the **CI/CD Engine Dashboard** and watch the logs stream in real time!

---

## 🛠️ Tech Stack & Architecture

| Technology | Why it was chosen |
|---|---|
| **Node.js + Express** | Non-blocking I/O suits the server's need to handle webhooks, API requests, and WebSocket connections concurrently. |
| **Redis + Bull** | Job queue handling persistence, retries, backoff, and concurrency control out of the box. |
| **ioredis (Pub/Sub)** | Dedicated connections for real-time, cross-process log streaming. |
| **PostgreSQL (pg)** | Relational model perfectly fits the `pipelines` → `runs` → `steps` → `logs` hierarchy. |
| **Docker** | Each pipeline step runs inside an isolated, ephemeral container (`docker run --rm`), ensuring reproducible builds without polluting the host. |
| **WebSockets (ws)** | Native WS server for low-latency log streaming to the React dashboard. |
| **React + TailwindCSS** | Clean, dark-mode, responsive user interface for monitoring runs and metrics. |

### System Architecture Flow

```mermaid
graph TB
    subgraph "External"
        GitHub["🐙 GitHub Webhooks"]
    end
    subgraph "Backend System"
        Server["🚀 API Server (Express + WebSockets)"]
        Worker["👷 Pipeline Worker (Bull)"]
    end
    subgraph "Infrastructure"
        Redis["⚡ Redis (Queue + Pub/Sub)"]
        Postgres["🗄️ PostgreSQL"]
        Docker["🐳 Docker Engine"]
    end
    subgraph "Client"
        Browser["🌐 React Dashboard"]
    end

    GitHub -->|"HMAC-verified POST"| Server
    Server -->|"Add Job"| Redis
    Worker -->|"Pick Job"| Redis
    Worker -->|"docker run"| Docker
    Worker -->|"publishLog()"| Redis
    Redis -->|"subscriber"| Server
    Server -->|"ws.send(logLine)"| Browser
    Worker <-->|"Save final status"| Postgres
    Server <-->|"Fetch History/Metrics"| Postgres
```

---

## 🏗️ Pipeline Features

- **Docker-Isolated Execution:** Each step runs in its own ephemeral container (`--rm`).
- **Per-Step Docker Images:** You can specify different images per step (e.g., `node:20-alpine`, `python:3.11-alpine`).
- **Parallel Step Execution:** Steps in a `parallel` group run concurrently to speed up builds.
- **Live Log Streaming:** Real-time logs streamed via WebSocket, backed by Redis Pub/Sub.
- **Metrics Dashboard:** Visualize runs per day, duration trends, success rates, and top pipelines.
- **Manual Triggers:** Admins can manually trigger pipelines directly from the dashboard.

---

## 🏃 How to Run This Project

> **There are 3 ways to run this project.** Choose the one that fits your use case.
>
> | # | Method | Best For | What You Need |
> |---|--------|----------|---------------|
> | 1 | **Local Development (Recommended)** | Day-to-day development with hot-reload | Node.js 18+, Docker |
> | 2 | **Full Docker Compose (Production)** | Testing the production build locally | Docker + Docker Compose only |
> | 3 | **Cloud Deployment (Railway / VPS / GCP)** | Hosting for real-world usage | See [Deployment Guide](docs/deploy.md) |

---

### 🟢 Method 1 — Local Development *(Recommended)*

This is the **proper way to run the project for development**. It uses `nodemon` for hot-reload on the backend and Vite's dev server for the frontend. Infrastructure (Postgres + Redis) runs in Docker containers.

**Prerequisites:**
- Node.js 18+
- Docker + Docker Compose
- Git

**Step-by-step:**

```bash
# 1. Clone the repository
git clone https://github.com/vshawale907/cicd-engine.git
cd cicd-engine

# 2. Install dependencies (root, backend, and frontend)
npm install
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# 3. Setup environment variables
cp backend/.env.example backend/.env.development
cp backend/.env.example backend/.env

# 4. Start infrastructure (PostgreSQL + Redis in Docker)
docker compose up -d

# 5. Run database migrations & seed the admin user
npm run migrate
```

On **Linux/macOS**:
```bash
ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD=admin npm run seed:admin
```

On **Windows (PowerShell)**:
```powershell
$env:ADMIN_EMAIL="admin@example.com"; $env:ADMIN_PASSWORD="admin"; npm run seed:admin
```

Now start the 3 processes — **each in its own terminal**:

```bash
# Terminal 1 — API Server (Express + WebSockets) on port 3000
npm run dev:backend

# Terminal 2 — Pipeline Worker (Bull queue + Docker execution)
npm run dev:worker

# Terminal 3 — Frontend Dashboard (Vite + React) on port 5173
npm run dev:frontend
```

✅ **Open** `http://localhost:5173` **and log in** with the admin credentials you just seeded.

> **Note:** The Vite dev server auto-proxies `/api`, `/ws`, and `/webhook` requests to `localhost:3000`, so you don't need to configure CORS or frontend env vars for local dev.

---

### 🐳 Method 2 — Full Docker Compose (Production Build)

This builds **all 5 services** (Postgres, Redis, API server, Worker, Frontend+Nginx) as Docker containers. No Node.js installation required on the host.

**Prerequisites:**
- Docker + Docker Compose

**Step-by-step:**

```bash
# 1. Clone the repository
git clone https://github.com/vshawale907/cicd-engine.git
cd cicd-engine

# 2. Setup environment variables
cp backend/.env.example backend/.env.development

# 3. Build and start all services
docker compose -f docker-compose.prod.yml up --build -d

# 4. Run database migration inside the server container
docker exec cicd_server_prod npm run migrate

# 5. Seed the admin user
docker exec -e ADMIN_EMAIL=admin@example.com -e ADMIN_PASSWORD=admin \
  cicd_server_prod npm run seed:admin
```

✅ **Open** `http://localhost` **(port 80)** — Nginx serves the frontend and reverse-proxies API/WebSocket/webhook traffic to the backend.

**To stop all services:**
```bash
docker compose -f docker-compose.prod.yml down
```

**To stop and remove volumes (full reset):**
```bash
docker compose -f docker-compose.prod.yml down -v
```

---

### ☁️ Method 3 — Cloud Deployment

For deploying to a real server (Railway, VPS, or GCP), see the detailed deployment guides:

- **[Railway Deployment](docs/deploy.md)** — Managed PaaS with free tier
- **[VPS Deployment](docs/deploy-vps.md)** — Self-hosted on any Linux server
- **[GCP Deployment](docs/deploy-gcp.md)** — Google Cloud Platform

---

### 🧪 Running Tests

```bash
# Run backend test suite (Jest)
npm run test:backend

# Or from the backend directory
cd backend
npm test              # single run
npm run test:watch    # watch mode
npm run test:coverage # with coverage report
```

---

### 📋 Quick Reference — All Available Scripts

These commands are run from the **project root**:

| Command | Description |
|---------|-------------|
| `npm run dev:backend` | Start API server with hot-reload (nodemon) |
| `npm run dev:worker` | Start pipeline worker with hot-reload (nodemon) |
| `npm run dev:frontend` | Start Vite dev server for the React dashboard |
| `npm run migrate` | Run database schema migrations |
| `npm run migrate:github` | Run GitHub OAuth database migrations |
| `npm run seed:admin` | Create an admin user (requires `ADMIN_EMAIL` & `ADMIN_PASSWORD` env vars) |
| `npm run test:backend` | Run backend Jest test suite |
| `docker compose up -d` | Start only infrastructure (Postgres + Redis) |
| `docker compose -f docker-compose.prod.yml up --build -d` | Start full production stack |

---

## 🛡️ Security Implementation
- **Passwords:** Hashed via native `bcrypt` (C++ bindings).
- **Webhooks:** Validated via HMAC-SHA256 with `crypto.timingSafeEqual` (timing-attack safe).
- **Session Auth:** Stateless JWTs (JSON Web Tokens) with a 7-day expiry. Stored entirely in React state (no local storage exposure).
- **Isolation:** Pipeline steps run in strictly isolated Docker containers.

---

## 📄 License
MIT License