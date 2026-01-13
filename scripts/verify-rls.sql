-- RLS Verification Script
-- This script demonstrates that Row-Level Security is properly configured
-- Run this against your Supabase database to verify anon access is blocked

-- ============================================
-- TEST 1: Verify anon role cannot read cancellations
-- ============================================
SET ROLE anon;
SELECT 'Testing anon access to cancellations...' AS test;

-- This should FAIL with a permission denied error
SELECT * FROM cancellations LIMIT 1;
-- Expected error: "new row violates row-level security policy"

-- ============================================
-- TEST 2: Verify anon role cannot insert cancellations
-- ============================================
SELECT 'Testing anon insert to cancellations...' AS test;

-- This should FAIL with a permission denied error
INSERT INTO cancellations (user_id, subscription_id, downsell_variant, reason, accepted_downsell)
VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 'A', 'test', false);
-- Expected error: "new row violates row-level security policy"

-- ============================================
-- TEST 3: Verify anon role cannot read subscriptions
-- ============================================
SELECT 'Testing anon access to subscriptions...' AS test;

-- This should FAIL with a permission denied error
SELECT * FROM subscriptions LIMIT 1;
-- Expected error: "new row violates row-level security policy"

-- ============================================
-- TEST 4: Verify anon role cannot update subscriptions
-- ============================================
SELECT 'Testing anon update to subscriptions...' AS test;

-- This should FAIL with a permission denied error
UPDATE subscriptions SET status = 'active' WHERE id = '00000000-0000-0000-0000-000000000000';
-- Expected error: "new row violates row-level security policy"

-- ============================================
-- TEST 5: Verify service_role CAN access data
-- ============================================
SET ROLE service_role;
SELECT 'Testing service_role access...' AS test;

-- These should SUCCEED
SELECT COUNT(*) AS cancellation_count FROM cancellations;
SELECT COUNT(*) AS subscription_count FROM subscriptions;

-- ============================================
-- SUMMARY
-- ============================================
SELECT '
RLS Verification Complete!

If you saw permission denied errors for anon role tests and successful
queries for service_role tests, then RLS is properly configured.

The application uses server-side API routes that authenticate with
service_role, ensuring only authorized backend code can access data.
' AS summary;

-- Reset to postgres role
RESET ROLE;
