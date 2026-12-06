# Supabase setup for MyPLAYER Evolution

## Architecture decision

MyPLAYER Evolution uses **Supabase-hosted PostgreSQL** as its long-term database. The React client must use the Supabase publishable/anon key only. Never put a Supabase service-role key in browser code, commit it to Git, or send it in chat.

The Node API remains responsible for trusted progression operations. Database access is protected by Supabase Auth and row-level security (RLS); every player profile is owned by the authenticated account that created it.

## Apply the database migration

The initial PostgreSQL schema is in:

`supabase/migrations/202612060001_initial_schema.sql`

From the project directory, after installing the Supabase CLI and linking your own Supabase project:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
```

You can also paste the migration into the Supabase SQL Editor. Do not run it against a database containing valuable production data without taking a backup first.

## Environment variables

The browser-side app will eventually need:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

The server-side API may use:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

The service-role key is a secret. Keep it only in the server's private environment settings. Never use a `VITE_` prefix for it.

## Current implementation status

This migration establishes the PostgreSQL version of the existing relational model, adds account ownership, and enables RLS. It does **not** yet connect the React app or Node API to Supabase. Existing browser local-storage saves remain the active save mechanism until authenticated cloud synchronization is implemented and tested. Do not delete browser saves during this transition.

## Data migration

Before switching an existing career to cloud storage, export a JSON backup from the app and keep a separate copy. A later migration/import step will map the existing save format into the database. Cloud sync must not overwrite a newer local save silently.
