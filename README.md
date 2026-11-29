# owlmate-web

The OwlMate web app (Next.js 16, React 19). Part of the OwlMate platform. See
[divyajain987/owlmate](https://github.com/divyajain987/owlmate) for the overall architecture.

- Talks **only** to `owlmate-gateway` over HTTPS. It never calls internal services directly.
- Uses Supabase only to sign in (email magic link). The user's access token is sent to the gateway.
- Holds no secrets: every variable is `NEXT_PUBLIC_*` and is public by design.

## Pages

| Route | What it does |
|---|---|
| `/` | Landing page |
| `/practice` | Pick a subject and chapter, answer questions, see marks and feedback (sign-in needed to submit) |

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

## Deploy

- **Vercel (recommended):** import this repo and set the three `NEXT_PUBLIC_*` variables. Vercel
  scales it automatically.
- **Any container host:** CI builds `ghcr.io/divyajain987/owlmate-web:<sha>` on `main`, using the
  repository variables `NEXT_PUBLIC_GATEWAY_URL`, `NEXT_PUBLIC_SUPABASE_URL` and
  `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

Add the web app's origin to the gateway's `CORS_ORIGINS`.
