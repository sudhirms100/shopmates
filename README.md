# ShopMate AI

AI marketing assistant for retail and fashion shops: product catalog (SQLite), Gemini marketing kits, a store chatbot with voice, and Kannada / Hindi / English.

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env` and set `GEMINI_API_KEY`
3. `npm run dev` → http://localhost:3000

## Deploy on Vercel
1. Import this repo at vercel.com → New Project (framework preset: **Other**; `vercel.json` sets the rest).
2. Add environment variable `GEMINI_API_KEY`.
3. Deploy.

Optional env vars: `GEMINI_MODEL`, `TRANSCRIBE_MODEL`, `TTS_MODEL`.

> On Vercel the SQLite database lives in `/tmp`, so it resets when the server goes cold. The 5 demo products load again automatically. For permanent data, move to a hosted database (e.g. Turso or Supabase).
