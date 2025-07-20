-- seed.sql
-- Database schema and seed data for subscription cancellation flow
-- Does not include production-level optimizations or advanced RLS policies

-- Clear existing data from tables in the correct order to avoid foreign key constraints
DELETE FROM subscriptions;
DELETE FROM cancellations;
DELETE FROM users;

-- Seed data for users
INSERT INTO users
  (id, email)
VALUES
  ('550e8400-e29b-41d4-a716-446655440001', 'dylan@migratemate.com'),
  ('550e8400-e29b-41d4-a716-446655440002', 'mihailo@migratemate.com'),
  ('550e8400-e29b-41d4-a716-446655440003', 'andrew@migratemate.com'),
  ('550e8400-e29b-41d4-a716-446655440004', 'alex@migratemate.com'),
  ('550e8400-e29b-41d4-a716-446655440005', 'jessica@migratemate.com'),
  ('550e8400-e29b-41d4-a716-446655440006', 'chris@migratemate.com'),
  ('550e8400-e29b-41d4-a716-446655440007', 'samantha@migratemate.com'),
  ('550e8400-e29b-41d4-a716-446655440008', 'ryan@migratemate.com'),
  ('550e8400-e29b-41d4-a716-446655440009', 'emily@migratemate.com'),
  ('550e8400-e29b-41d4-a716-446655440010', 'brandon@migratemate.com');

-- Seed subscriptions with $25 and $29 plans
-- Uses realistic next billing dates that simulate monthly subscription cycles
-- Each user subscribed on different days, so they have different renewal dates
INSERT INTO subscriptions
  (id, user_id, monthly_price, original_monthly_price, status, current_period_end)
VALUES
  -- Next billing on 15th of next month (simulates subscription started on 15th)
  ('650e8400-e29b-41d4-a716-446655440001', '550e8400-e29b-41d4-a716-446655440001', 2500, 2500, 'active', '2025-02-15'),

  -- Next billing on 5th of next month (simulates subscription started on 5th)  
  ('650e8400-e29b-41d4-a716-446655440002', '550e8400-e29b-41d4-a716-446655440002', 2900, 2900, 'active', '2025-02-05'),

  -- CANCELLED SUBSCRIPTION - Access until 20th of next month (for testing UI)
  ('650e8400-e29b-41d4-a716-446655440003', '550e8400-e29b-41d4-a716-446655440003', 2500, 2500, 'pending_cancellation', '2025-02-20'),

  -- Next billing on 10th of next month (simulates subscription started on 10th)
  ('650e8400-e29b-41d4-a716-446655440004', '550e8400-e29b-41d4-a716-446655440004', 2900, 2900, 'active', '2025-02-10'),

  -- Next billing on 8th of next month (simulates subscription started on 8th)
  ('650e8400-e29b-41d4-a716-446655440005', '550e8400-e29b-41d4-a716-446655440005', 2500, 2500, 'active', '2025-02-08'),

  -- Next billing on 25th of next month (simulates subscription started on 25th)
  ('650e8400-e29b-41d4-a716-446655440006', '550e8400-e29b-41d4-a716-446655440006', 2900, 2900, 'active', '2025-02-25'),

  -- Next billing on 12th of next month (simulates subscription started on 12th)
  ('650e8400-e29b-41d4-a716-446655440007', '550e8400-e29b-41d4-a716-446655440007', 2500, 2500, 'active', '2025-02-12'),

  -- Next billing on 28th of next month (simulates subscription started on 28th)
  ('650e8400-e29b-41d4-a716-446655440008', '550e8400-e29b-41d4-a716-446655440008', 2900, 2900, 'active', '2025-02-28'),

  -- Next billing on 18th of next month (simulates subscription started on 18th)
  ('650e8400-e29b-41d4-a716-446655440009', '550e8400-e29b-41d4-a716-446655440009', 2500, 2500, 'active', '2025-02-18'),

  -- Next billing on 7th of next month (simulates subscription started on 7th)
  ('650e8400-e29b-41d4-a716-446655440010', '550e8400-e29b-41d4-a716-446655440010', 2900, 2900, 'active', '2025-02-07'); 