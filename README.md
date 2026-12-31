# SplitEasy

An expense-splitting app: create groups, add members, log expenses and see who owes whom.

**Live app:** https://spliteasy-sachin.netlify.app

## Features

- Groups and members (add members by email)
- Expenses with validation on exact splits
- Settle-up suggestions based on group balances
- Two-step settlement: the payer reports a payment, the receiver confirms or rejects it
- Cookie-based authentication with access and refresh tokens

## Tech stack

- **Frontend:** React, React Router (framework mode), TypeScript, TanStack Query, react-hook-form, zod
- **Backend:** Node.js, Express, TypeScript, MongoDB (Mongoose), zod
- **Hosting:** Netlify (frontend), Render (backend)

## Project structure

```
splitease-sachin/
├── backend/            # Express + MongoDB API
├── app/                # Frontend routes and UI
├── api-functions/      # Mutations (TanStack Query)
├── tanstack-getters/   # Queries (TanStack Query)
├── public/_redirects   # Netlify API proxy and SPA fallback
└── package.json        # Frontend package
```

## How requests reach the API

The frontend always calls `/api/...`. The `/api` prefix is removed before the request reaches Express.

| Environment | Forwarded by | Destination |
| --- | --- | --- |
| Local | Vite proxy (`vite.config.ts`) | `http://localhost:3000` |
| Production | Netlify (`public/_redirects`) | `https://splitease-sachin.onrender.com` |

The browser sees a single origin, so the `SameSite=Strict` auth cookies work in both environments.

## Getting started

### Prerequisites

- Node.js 20.6 or newer (needed for `--env-file`)
- npm
- MongoDB (local or MongoDB Atlas)

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Fill in `.env` before starting. Follow `.env.example` for the exact variable names:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
JWT_SECRET=<long-random-string>
FRONTEND_URL=http://localhost:5173
```

Generate a secret with:

```bash
openssl rand -hex 32
```

### 2. Frontend

In a second terminal, from the repo root:

```bash
npm install
npm run dev
```

Open http://localhost:5173.

## Authentication

- Both tokens are stored in `HttpOnly` cookies, so frontend JavaScript cannot read them.
- The **access token** is short-lived and proves who you are on each request.
- The **refresh token** is long-lived and tied to a session stored in the database.
- The auth middleware issues a new access token when needed, so you stay signed in.
- Logging out deletes the session and clears both cookies.

## Tests

Unit tests for the settlement suggestion calculation (`calculateSettlementAccounts`) are in `backend/test/splitup.test.js`, written with Jest.

Run them with:

    cd backend
    npm install
    npm run test

They cover:

- Three people with unequal payments
- Four people, where one person pays two others
- Everyone paid the same amount (nothing to settle)
- No expenses (nothing to settle)
## Settlements

| Status | Effect on the amount to settle |
| --- | --- |
| Succeeded | Subtracted |
| Reported | Shown as awaiting confirmation |
| Rejected | Shown as rejected, not subtracted |

## Expense validation

For exact splits:

- Split amounts cannot add up to more than the expense amount.
- A participant cannot appear twice in the same expense.

Both rules are enforced by the backend and the database.

## Deployment

### Backend (Render)

Create a **Web Service** with these settings:

| Setting | Value |
| --- | --- |
| Language | Node |
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |

- `npm start` runs `tsx index.ts`, so `tsx` must be listed in `dependencies`.
- Add the variables from `.env.example` in the **Environment** tab. Do not set `PORT`.
- Set `FRONTEND_URL=https://spliteasy-sachin.netlify.app` (no trailing slash).
- Allow Render to connect in MongoDB Atlas under **Network Access**.
- On the free plan, the service sleeps when idle, so the first request can be slow.

### Frontend (Netlify)

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Publish directory | `build/client` |

`public/_redirects`:

```
/api/*   https://splitease-sachin.onrender.com/:splat   200
/*       /index.html                                    200
```

No API URL environment variable is needed.

## Scripts

| Where | Command | What it does |
| --- | --- | --- |
| `backend/` | `npm run dev` | Run the API with auto-reload |
| `backend/` | `npm start` | Run the API in production |
| root | `npm run dev` | Run the frontend dev server |
| root | `npm run build` | Build the frontend for production |

## Secrets

- Never commit `.env`. Commit only `.env.example` with placeholder values.
- If a secret is committed or shared by mistake, change it immediately.
