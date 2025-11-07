# Web (Next.js)

This frontend is a lightweight login client for the FastAPI + SQLAlchemy backend located in `../api`. The login screen posts credentials to `/auth/login`, saves the returned JWT in `localStorage`, and surfaces helpful status text for the user.

## Prerequisites

- Node.js 18+
- The API service running locally on port `4005` (see `../api/README.md`).

## Environment Variables

Create a `.env.local` file (already pre-filled for local development) with the API base URL:

```
NEXT_PUBLIC_API_BASE_URL=http://localhost:4005
```

## Install & Run

```bash
npm install       # do this once (already run for you)
npm run dev       # starts Next.js on http://localhost:3005 (use -p to change)
```

Open [http://localhost:3005/login](http://localhost:3005/login) and sign in with the seeded user:

- Email: `demo@example.com`
- Password: `Password123!`

After a successful login the JWT is stored under the `auth_token` key in `localStorage`, and you'll be redirected to the minimalist welcome page.
