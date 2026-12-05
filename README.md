# owlmate-web

The OwlMate web app (Next.js 16, React 19). Part of the OwlMate platform. See
[divyajain987/owlmate](https://github.com/divyajain987/owlmate) for the overall architecture.

- Talks **only** to `owlmate-gateway` over HTTPS. It never calls internal services directly.
- Uses Supabase only to sign in (email magic link). The user's access token is sent to the gateway.
- Holds no secrets. Its three settings (`GATEWAY_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`) are public
  and read at runtime, so the same image runs in every environment.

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

CI builds `ghcr.io/divyajain987/owlmate-web:<sha>` on `main`. Run it with the three settings as
environment variables. On AWS the stack does this for you (see the owlmate repo's `docs/deploy-aws.md`).

Add the app's address to the Supabase project's redirect URLs (Authentication → URL Configuration).
If the gateway is on a different origin, add the app's origin to the gateway's `CORS_ORIGINS`.
