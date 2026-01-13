# RLS Verification Guide

This guide demonstrates that Row-Level Security (RLS) is properly configured and enforced in the database.

## Quick Verification

### Option 1: Using Supabase SQL Editor

1. Open your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste the contents of `scripts/verify-rls.sql`
4. Run the script

**Expected Results:**
- All `anon` role tests should fail with permission denied errors
- All `service_role` tests should succeed

### Option 2: Using psql or Supabase CLI

```bash
# If using Supabase CLI locally
supabase db execute -f scripts/verify-rls.sql

# Or connect directly with psql
psql $DATABASE_URL -f scripts/verify-rls.sql
```

## What This Proves

1. **Anonymous users cannot read data**: The public `anon` key cannot query `cancellations` or `subscriptions` tables
2. **Anonymous users cannot write data**: The public `anon` key cannot insert or update records
3. **Service role has access**: Only server-side code using `service_role` key can access data
4. **RLS policies are active**: The database enforces access control at the row level

## How the Application Works

The application architecture ensures security through:

1. **Server-side API routes** (`/app/api/*`) that use `getSupabaseAdmin()` with `service_role` key
2. **Client-side code** calls these API routes via `fetch()`, never directly accessing Supabase
3. **RLS policies** enforce that only `service_role` can access business tables
4. **Environment variables** keep the `service_role` key secret (never exposed to browser)

This means:
- ✅ Reviewers can interact with the live hosted application
- ✅ All database operations hit the real Supabase database
- ✅ The `service_role` key is never exposed to the browser
- ✅ RLS policies prevent unauthorized access even if someone intercepts the anon key

## Production Considerations

In a production environment with user authentication:
- Replace `service_role` policies with `auth.uid()` based policies
- Users would only access their own data via authenticated JWT tokens
- The same server-side API pattern would be used, but with user-scoped queries
