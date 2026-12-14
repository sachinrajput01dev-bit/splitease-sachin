# SplitEasy

An expense-splitting app: create groups, add members, log expenses and see who owes whom.

- **Frontend:** React (React Router), TypeScript, TanStack Query, react-hook-form + zod
- **Backend:** Node.js, Express, MongoDB (Mongoose), zod, TypeScript
- **Auth:** access token + refresh token

Both the frontend and the backend are written in TypeScript.

## Project structure

```
splitease-sachin/
├── backend/        # Express + MongoDB API
├── app/            # Frontend routes and UI
├── api-functions/  # Mutations (TanStack Query)
├── tanstack-getters/  # Queries (TanStack Query)
└── package.json    # Frontend package
```

## Prerequisites

- Node.js 20.6 or newer (needed for `--env-file`)
- npm
- A MongoDB database (local, or a free MongoDB Atlas cluster)

## Getting started

### 1. Start the backend

```bash
cd backend
```

Create your env file from the example:

```bash
cp .env.example .env
```

Open `.env` and fill in the values:

- Paste your **MongoDB URI**
- Set the **JWT secrets** used to sign and decode the access and refresh tokens (use long random strings)

Generate a strong secret with:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Example (variable names may differ, so always follow `.env.example`):

```env
PORT=3000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>/<db>
ACCESS_TOKEN_SECRET=your_long_random_secret
REFRESH_TOKEN_SECRET=another_long_random_secret
CLIENT_URL=http://localhost:5173
```

Install dependencies and run:

```bash
npm install
npx tsx watch --env-file=.env index.ts
```

The `--env-file` flag loads `.env` directly, so no `dotenv` package is needed. The API should now be running on the port you set.

### 2. Start the frontend

Go one directory up to the repo root:

```bash
cd ..
npm install
npm run dev
```

Open the URL printed in the terminal (usually http://localhost:5173) and enjoy the app.

## Authentication

The app uses a two-token system:

- **Access token:** short-lived, sent with API requests to prove who you are.
- **Refresh token:** long-lived, used to get a new access token when the old one expires, so you stay logged in without signing in again.

If a request fails because the access token expired, the client uses the refresh token to get a new one and retries.

## Environment and secrets

- Never commit `.env`. It is listed in `.gitignore`.
- Commit only `.env.example`, with placeholder values.
- If a secret is ever committed by mistake, rotate it immediately.

## Deployment

- **Frontend:** Netlify (see `netlify.toml`). Set the API URL as an environment variable in the Netlify dashboard.
- **Backend:** deploy to a host that runs long-lived Node servers (Render, Railway, Fly.io or a VPS). Set the same variables from `.env` in that host's dashboard.
- Set CORS on the backend to allow only your frontend domain. If the frontend and backend are on different domains, cookies need `secure: true` and `sameSite: "none"`.

## Scripts

| Where | Command | What it does |
| --- | --- | --- |
| `backend/` | `npx tsx watch --env-file=.env index.ts` | Run the API with auto-reload |
| root | `npm run dev` | Run the frontend dev server |
| root | `npm run build` | Build the frontend for production |