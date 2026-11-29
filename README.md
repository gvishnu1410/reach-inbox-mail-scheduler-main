# ReachInbox Email Scheduler (Phase 1) 🚀

A production-grade full-stack system for scheduling and sending emails with strict persistence, idempotency, and restart safety. Built for high reliability and provider safety.

## 🏗️ Architecture Overview

### 1. Precision Scheduling (No Cron)
We avoid unreliable cron systems. Instead, we use **BullMQ delayed jobs**.
- **Execution**: When a user schedules a campaign, each email is enqueued with a precise millisecond delay offset from the `startTime`.
- **Reliability**: If the server restarts, BullMQ reconnects to Redis and resumes all pending jobs exactly where it left off.

### 2. Persistence & Restart Safety
- **PostgreSQL (Prisma)**: Stores all campaign metadata and individual email records with status (`pending`, `sent`, `failed`).
- **Redis**: Acts as the backend for BullMQ, managing the job queue and atomic rate-limit counters.
- **Duality**: Every action is mirrored in the DB. A job only marks itself as "sent" in the DB after a successful SMTP response.

### 3. Rate Limiting & Flow Control
We implement a **3-Tier Atomic Limit** system using Redis to ensure provider safety:
- **Global Limit**: Prevents flooding the system.
- **Sender Limit**: Prevents individual SMTP accounts from being flagged as spam.
- **Batch Limit**: User-defined limit per outreach campaign.
- **Smart Rescheduling**: If a limit is hit, the worker automatically moves the job back to the "delayed" state until the next hour window starts.

### 4. Concurrency & Pacing
- **Worker Concurrency**: Multiple emails can be sent in parallel via configurable worker counts.
- **Smart Pacing**: Every email send is separated by a customizable `delayBetweenEmails` (default 2s) to bypass basic throttle detectors.

---

## 🛠️ Feature Mapping

### 🔙 Backend Features
| Feature | Implementation | References |
| :--- | :--- | :--- |
| **Scheduler** | No-Cron BullMQ delayed engine | `email.worker.ts` |
| **Persistence** | Postgres ACID compliance (Prisma) | `schema.prisma` |
| **Rate Limiting** | 3-Tier Multi-Instance Limits | `rate-limit.service.ts` |
| **Concurrency** | Parallel job processing | `email.worker.ts` |
| **Multi-Sender** | Round-robin SMTP delivery | `mail.service.ts` |

### 🎨 Frontend Features
| Feature | Implementation | References |
| :--- | :--- | :--- |
| **Auth** | Google OAuth via NextAuth | `app/login/page.tsx` |
| **Dashboard** | Real-time campaign tracking | `app/dashboard/page.tsx` |
| **Compose** | CSV/TXT upload & Pacing config | `components/ComposeModal.tsx` |
| **Analytics** | Filterable status tables (Sent/Queued) | `components/EmailTable.tsx` |

---

## 🚀 Setup & Installation

### 1. Prerequisites
- **Node.js**: v18+
- **Docker Desktop**: Running (for Postgres & Redis)

### 2. Backend Setup
```bash
cd backend
npm install
docker-compose up -d     
npx prisma db push      
npm run dev            
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev             
```

### 4. Setting up Ethereal Email
For local development, we use [Ethereal](https://ethereal.email/) for safe testing.
1. Go to [ethereal.email](https://ethereal.email/create).
2. Click **"Create Ethereal Account"**.
3. Copy the **Username** and **Password** into your `.env`.
4. You can view all "sent" emails at [ethereal.email/messages](https://ethereal.email/messages).

---

## 🔑 Environment Variables

### Backend (`/backend/.env`)
| Variable | Description | Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | PostgreSQL Connection String | `postgresql://...` |
| `REDIS_URL` | Redis Connection String | `redis://localhost:6379` |
| `SMTP_USERS` | Comma-separated SMTP accounts | `user1,user2` |
| `SMTP_PASSES` | Comma-separated passwords | `pass1,pass2` |
| `WORKER_CONCURRENCY` | Parallel senders | `5` |

### Frontend (`/frontend/.env.local`)
| Variable | Description |
| :--- | :--- |
| `NEXT_PUBLIC_API_URL` | URL of the backend API (e.g., `http://localhost:5000/api`) |
| `GOOGLE_CLIENT_ID` | OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth Client Secret |
| `NEXTAUTH_SECRET` | Used to encrypt auth tokens |
