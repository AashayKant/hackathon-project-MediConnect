# MediConnect AI Phase 1 Setup

This guide is for getting the core demo app stable locally.

## Required Environment

Create `.env` from `.env.example` and fill:

```env
DATABASE_URL="postgresql://..."
NEXT_PUBLIC_SUPABASE_URL="https://your-project-ref.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
DEMO_USER_PASSWORD="password"
GEMINI_API_KEY="your-gemini-api-key"
RESEND_API_KEY="re_yourresendkey"
```

Use the Supabase pooler/session connection string for `DATABASE_URL` if the direct database host is unreachable.

## Database Setup

```bash
npm.cmd run db:setup
```

This runs:

```bash
prisma generate
prisma db push
prisma db seed
```

The seed clears existing app-table data, then creates fresh demo content.

If `SUPABASE_SERVICE_ROLE_KEY` is configured, the seed also creates or updates matching Supabase Auth demo users.

## Demo Login

```text
patient@mediconnect.ai / password
admin@mediconnect.ai / password
dr.smith@mediconnect.ai / password
```

If you change `DEMO_USER_PASSWORD`, use that password instead.

## Run App

```bash
npm.cmd run dev
```

Open:

```text
http://localhost:3000
```

## Verification

```bash
npm.cmd run lint
npx.cmd tsc --noEmit
npx.cmd prisma validate
npm.cmd run build
```

## Safety Notes

- Never expose `SUPABASE_SERVICE_ROLE_KEY` in the browser, screenshots, or client code.
- `prisma/seed.ts` is destructive for app demo data.
- AI features fall back to demo responses when `GEMINI_API_KEY` is missing.
