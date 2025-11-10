# Auth Starter Monorepo

Two coordinated apps:

- `api/` – FastAPI + SQLAlchemy service that authenticates users and issues JWTs.
- `web/` – Next.js frontend with a fully wired login page hitting the API.

## Backend (FastAPI)

Quick helper script (updates `api/.env` + `web/.env.local` and boots the API):

```bash
./scripts/run_backend.sh            # defaults to port 4005
./scripts/run_backend.sh 4100       # custom backend port
```

Manual steps if you prefer full control:

```bash
cd api
python3 -m venv .venv          # optional but recommended
source .venv/bin/activate
pip install -r requirements.txt
python seed.py                 # creates dev.db and demo user
uvicorn main:app --reload --port 4005
```

The `.env` file is pre-populated with:

```
DATABASE_URL=sqlite:///./dev.db
JWT_SECRET=dev_super_secret_key_change_me
ACCESS_TOKEN_EXPIRE_MINUTES=60
PORT=4005
CLIENT_ORIGIN=http://localhost:3005
OPENAI_API_KEY=your_openai_api_key_here
```

### OpenAI API Key Setup

The chatbot flow builder requires an OpenAI API key to function:

1. Get your API key from [OpenAI Platform](https://platform.openai.com/api-keys)
2. Add it to `api/.env`: `OPENAI_API_KEY=sk-...`
3. The key is already configured in the codebase and will be loaded automatically

See `api/README.md` for detailed instructions on obtaining an API key.

## Frontend (Next.js)

Helper script to sync CORS + port and start Next.js:

```bash
./scripts/run_frontend.sh           # defaults to port 3005
./scripts/run_frontend.sh 3200      # custom frontend port (backend sees CLIENT_ORIGIN update)
```

Manual steps if needed:

```bash
cd web
npm install
npm run dev
```

Visit `http://localhost:3005/login` (or whatever port you pass to the script/`next dev`) and sign in with `demo@example.com / Password123!`. After login the token is saved to `localStorage`, and you’ll land on the simple welcome screen at `/`. When you run the backend via `scripts/run_backend.sh`, the script keeps `web/.env.local`’s `NEXT_PUBLIC_API_BASE_URL` in sync with the backend port.
# handbook_interview
