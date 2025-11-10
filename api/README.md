# API (FastAPI + SQLAlchemy)

FastAPI service that validates credentials, hashes passwords with bcrypt, and issues JWT access tokens consumed by the Next.js frontend.

## Setup

```bash
python3 -m venv .venv          # optional but recommended
source .venv/bin/activate
pip install -r requirements.txt
python seed.py                 # creates dev.db and demo user
```

## Environment

Values live in `.env` (already present):

```
DATABASE_URL=sqlite:///./dev.db
JWT_SECRET=dev_super_secret_key_change_me
ACCESS_TOKEN_EXPIRE_MINUTES=60
PORT=4000
CLIENT_ORIGIN=http://localhost:3000
OPENAI_API_KEY=your_openai_api_key_here
```

### Getting an OpenAI API Key

The chatbot flow builder requires an OpenAI API key to process natural language and generate diagram structures.

1. Visit [OpenAI Platform](https://platform.openai.com/api-keys)
2. Sign in or create an account
3. Navigate to "API keys" in your account settings
4. Click "Create new secret key"
5. Copy the generated key (it starts with `sk-`)
6. Add it to `api/.env` as `OPENAI_API_KEY=sk-...`

**Important:** Keep your API key secure and never commit it to version control. The `.env` file is already in `.gitignore`.

## Run

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 4000
```

## Login Endpoint

`POST /auth/login`

```json
{
  "email": "demo@example.com",
  "password": "Password123!"
}
```

On success you'll get `{ "token": "<jwt>", "user": { ... } }` where the user block mirrors the database record.
