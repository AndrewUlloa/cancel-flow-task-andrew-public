# Migrate Mate - Subscription Cancellation Flow Challenge

## Overview

Convert an existing Figma design into a fully-functional subscription-cancellation flow for Migrate Mate. This challenge tests your ability to implement pixel-perfect UI, handle complex business logic, and maintain security best practices.

## Objective

Implement the Figma-designed cancellation journey exactly on mobile + desktop, persist outcomes securely, and instrument the A/B discount logic.

## What's Provided

This repository contains:
- ✅ Next.js 14 + TypeScript + Tailwind scaffold
- ✅ Stub `api/subscription.ts` returning `{ userId, currentPrice }`
- ✅ `seed.sql` with users table (25/29 USD plans) and empty cancellations table
- ✅ `.env.example` with Supabase configuration template
- ✅ Basic Supabase client setup in `src/lib/supabase.ts`

## Tech Stack (Preferred)

- **Next.js 14** with App Router
- **React** with TypeScript
- **Tailwind CSS** for styling
- **Supabase** (Postgres + Row-Level Security)

> **Alternative stacks allowed** if your solution:
> 1. Runs with `npm install && npm run dev`
> 2. Persists to a Postgres-compatible database
> 3. Enforces table-level security

## Must-Have Features

### 1. Progressive Flow (Figma Design)
- Implement the exact cancellation journey from provided Figma
- Ensure pixel-perfect fidelity on both mobile and desktop
- Handle all user interactions and state transitions

### 2. Deterministic A/B Testing (50/50 Split)
- **On first entry**: Assign variant via cryptographically secure RNG
- **Persist** variant to `cancellations.variant` field
- **Reuse** variant on repeat visits (never re-randomize)
- **Never** rely on user_id hashing for assignment

**Variant A**: No discount screen
**Variant B**: Show "$10 off" offer
- Price $25 → $15, Price $29 → $19
- **Accept** → Log action, redirect back to app
- **Decline** → Continue to reason picker

### 3. Data Persistence
- Mark subscription as `pending_cancel` in database
- Create cancellation record with:
  - `user_id`
  - `variant` (A or B)
  - `reason` (from user selection)
  - `accepted_discount` (boolean)
  - `created_at` (timestamp)

### 4. Security Requirements
- **Row-Level Security (RLS)** policies
- **Input validation** on all user inputs
- **CSRF/XSS protection**
- Secure handling of sensitive data

### 5. Reproducible Setup
- `npm run db:reset` recreates schema and seed data
- Clear documentation for environment setup

## Out of Scope

- **Payment processing** - Stub with comments or mocks
- **User authentication** - Use mock user data
- **Email notifications** - Not required
- **Analytics tracking** - Focus on core functionality

## Getting Started

1. **Clone this repository**
2. **Install dependencies**: `npm install`
3. **Set up environment**: Copy `.env.example` to `.env.local` and configure
4. **Set up database**: Run `npm run db:reset` and follow instructions
5. **Start development**: `npm run dev`

## Database Schema

The `seed.sql` file includes:
- `users` table with sample users
- `subscriptions` table with $25 and $29 plans
- `cancellations` table (empty, ready for your implementation)
- Basic RLS policies (enhance as needed)

## Evaluation Criteria

- **Functionality (40%)**: Feature completeness and correctness
- **Code Quality (25%)**: Clean, maintainable, well-structured code
- **Pixel/UX Fidelity (15%)**: Accuracy to Figma design
- **Security (10%)**: Proper RLS, validation, and protection
- **Documentation (10%)**: Clear README and code comments

## Deliverables

1. **Working implementation** in this repository
2. **One-page README.md** (≤600 words) explaining:
   - Architecture decisions
   - Security implementation
   - A/B testing approach
3. **Clean commit history** with meaningful messages

## Timeline

Submit your solution within **72 hours** of receiving this repository.

## AI Tooling

Using Cursor, ChatGPT, Copilot, etc. is **encouraged**. Use whatever accelerates your development—just ensure you understand the code and it runs correctly.

## Questions?

Review the challenge requirements carefully. If you have questions about specific implementation details, make reasonable assumptions and document them in your README.

---

**Good luck!** We're excited to see your implementation.
