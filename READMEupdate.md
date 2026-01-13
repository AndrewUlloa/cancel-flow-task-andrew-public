# Migrate Mate - Subscription Cancellation Flow

This project implements a comprehensive and secure subscription cancellation flow for Migrate Mate. It was built as a demonstration of front-end development skills, covering UI/UX implementation from a Figma design, complex state management, A/B testing, and robust security practices with a Supabase back-end.

## For Reviewers: Interacting with the Hosted Demo

**No local setup required!** The application is deployed to Vercel and connects to a live Supabase database. You can:

1. **Access the deployed application** via the Vercel URL
2. **Interact with the full cancellation flow** - all actions write to the real database
3. **Verify RLS is enforced** - see `scripts/verify-rls.md` for instructions on proving that anonymous access is blocked
4. **Check the database** - view data in Supabase dashboard to see cancellations and subscription updates in real-time

**Key Points:**

- All database operations go through server-side API routes (`/app/api/*`)
- The `service_role` key is never exposed to the browser (check DevTools Network tab)
- RLS policies prevent the public `anon` key from accessing business tables
- The application demonstrates production-ready security patterns without requiring user authentication

## Architecture & Tech Stack

The application is a modern, server-rendered React application built on the **Next.js App Router**. This provides a robust foundation with features like server-side rendering, API routes, and optimized performance out of the box.

- **Framework:** Next.js 15 with React 19
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Animations:** `framer-motion`
- **Database & Back-end:** Supabase (PostgreSQL)
- **Deployment:** Vercel

### Key Dependencies & Rationale

- **`framer-motion`**: Chosen to create a fluid, app-like experience. Instead of jarring re-renders between steps, it provides smooth, animated transitions that guide the user through the cancellation flow seamlessly.
- **`clsx` & `tailwind-merge`**: Essential utilities for a project using Tailwind CSS. They allow for robust and conflict-free management of conditional CSS classes, preventing style bugs and keeping the component code clean.
- **`class-variance-authority`**: Used to create a powerful, reusable, and variant-based `Button` component. This promotes design consistency across the application and simplifies the creation of new button styles.

### Project Configuration & Developer Experience

The initial project scaffold was enhanced to improve consistency and developer experience:

- **ESLint (`eslint.config.mjs`):** We integrated `eslint-plugin-tailwindcss` and added custom rules to enforce design system consistency, such as disallowing hard-coded pixel font sizes in favor of the established `rem`-based theme scale.
- **TypeScript (`tsconfig.json`):** We enabled `"forceConsistentCasingInFileNames": true` to prevent cross-platform compatibility issues between case-sensitive (Linux) and case-insensitive (macOS, Windows) file systems, ensuring more reliable builds.
- **Next.js (`next.config.ts`):** The configuration was updated to allow remote images from Vercel's Blob storage, which is used for the imagery within the cancellation modal.

### Design System & Styling Architecture

A deliberate and scalable styling architecture was established to ensure design consistency and maintainability.

- **Foundation in `globals.css`:** Instead of relying solely on Tailwind's default theme, we established our foundational design tokens (e.g., custom color palette) as CSS variables in `globals.css`. This makes the core theme values accessible throughout the application and provides a single source of truth for the design system.

- **`class-variance-authority` (CVA):** This library was the cornerstone of our component styling strategy. CVA allows us to create a type-safe, variant-based component API. For example, our `Button` component has a single base style and multiple variants (`primary`, `secondary`, `danger`) and sizes. This enforces consistency, eliminates one-off styles, and makes it trivial to create new UI elements that adhere to the established design system.

- **Global Punctuation Utilities:** To enhance typographic polish, we added custom CSS utilities (e.g., `.no-break-punctuation`) that prevent punctuation from wrapping onto a new line. This subtle improvement keeps sentences visually cohesive and improves readability on narrow viewports.

- **Conflict-Free Class Management (`tailwind-merge` + `clsx`):** Building complex, conditional UI components often leads to conflicting Tailwind classes (e.g., applying both `px-2` and `px-4`). We use `tailwind-merge` to intelligently resolve these conflicts, ensuring predictable styling. `clsx` is used alongside it to provide a clean and readable syntax for applying conditional classes. This combination is a professional standard for building robust and bug-free components with Tailwind CSS.

## Design Philosophy & Human-Computer Interaction (HCI)

The user experience was guided by three core HCI principles: **Simplicity, Fluidity, and Delight**

- **Simplicity (Progressive Disclosure):** The modal avoids overwhelming the user by presenting a long form. Instead, it uses a multi-step approach that reveals questions progressively. This reduces cognitive load and makes the process feel less intimidating.
- **Fluidity (Seamless Transitions):** `framer-motion` is used extensively to create a sense of fluidity. The modal slides in smoothly, and each step transitions with a gentle animation. This makes the experience feel cohesive and polished, avoiding the jarring feeling of a traditional web form. The animated `ProgressPill` component in the modal header further reinforces the user's sense of progress.
- **Delight & Feedback:** Even in a negative flow like cancellation, small details matter. The UI provides immediate feedback through micro-interactions, such as button states, hover effects, and the character counter on the feedback form. Furthermore, the entire form state is meticulously managed, ensuring that all user inputs are cleared upon completion, providing a clean slate for any future interactions.

## Security Implementation

Security was a critical consideration throughout the development process, with a focus on protecting user data and ensuring the application's integrity.

### Row-Level Security (RLS)

The primary security mechanism is Supabase's Row-Level Security (RLS). RLS is enabled and **strictly enforced** on all business tables (`cancellations`, `subscriptions`) to ensure that data is not exposed or manipulated without authorization.

**Current Implementation:**

- **Service-role only access**: Only the `service_role` key can read or write to `cancellations` and `subscriptions` tables
- **Anonymous access blocked**: The public `anon` key is explicitly denied access via RLS policies
- **Server-side API routes**: All database operations go through Next.js API routes (`/app/api/*`) that use `getSupabaseAdmin()` with the `service_role` key
- **Client-side isolation**: The browser never receives the `service_role` key; it only calls our API routes via standard `fetch()` requests

**How Reviewers Can Interact:**
The hosted application on Vercel connects to a live Supabase database. Reviewers can:

- ✅ Use the deployed application URL to interact with the full cancellation flow
- ✅ See real data being written to the Supabase database
- ✅ Verify RLS is working by checking that the `anon` key cannot access data (see `scripts/verify-rls.sql`)
- ✅ Inspect data in the Supabase Dashboard (if granted access): open the Supabase project → Table Editor → `public.cancellations` and `public.subscriptions` to see live rows written by the app

**Verification:**
Run `scripts/verify-rls.sql` against your Supabase database to demonstrate that:

1. Anonymous users (`anon` role) cannot read or write to business tables
2. Service role can access data (as used by the application)

**Production Path:**
In a production environment with user authentication, these policies would be replaced with `auth.uid()`-based policies that allow users to access only their own data via authenticated JWT tokens, while maintaining the same server-side API architecture.

### Environment Variable Management

All sensitive credentials, such as Supabase API keys, are managed through environment variables. The application correctly separates local development credentials (`.env.local`) from production credentials, which are securely configured in Vercel. The `SUPABASE_SERVICE_ROLE_KEY` is carefully handled to ensure it is never exposed to the client-side.

## A/B Testing Approach

The application includes a deterministic A/B testing system to test the effectiveness of a downsell offer during the cancellation flow.

- **Variant Assignment:** When a user enters the cancellation flow for the first time, a simple but deterministic hashing function is used on their user ID to assign them to either **Variant A** (standard flow) or **Variant B** (downsell offer). Variant B now dynamically skips directly to the survey completion step if the user has already found a job, avoiding irrelevant retention prompts.
- **Persistence:** The assigned variant is stored in the browser's `localStorage`. This ensures that the user has a consistent experience if they leave and re-enter the flow.
- **Tracking:** Upon completion, the assigned variant and the outcome are persisted to the `cancellations` table, allowing for future analysis of the A/B test's performance.

## Project Journey: From Concept to Completion

This project was developed in a structured, iterative manner, evolving from a basic scaffold into a polished, secure, and fully functional application. The commit history tells a story of building, refining, and hardening the codebase.

### 1. Foundation & Initial UI

The project began with a standard Next.js + Supabase template. The initial phase focused on setting up the core project structure and building out the main profile page UI with mock data. This established the foundational components (`ProfileCard`, `SubscriptionManagement`, etc.) and the basic styling architecture that would be expanded upon later.

### 2. Building the Core Cancellation Experience

The bulk of the development effort was dedicated to implementing the multi-step cancellation modal. The thought process was to build a user-centric flow that felt intuitive and non-confrontational.

- **Actions Taken:** We started by creating the `CancellationSurveyModal` and breaking down the complex flow into individual, manageable step components. We integrated `framer-motion` early in this phase to ensure that all transitions were animated, creating a fluid user experience from the outset. Key UI elements like the animated progress indicator and the shared "Continue" button were built to unify the experience across all steps.
  - **Personalised Entry Question:** Added an initial "Have you found a job yet?" prompt that sets a `userHasFoundJob` flag, allowing downstream steps to adapt based on the user's circumstances.
  - **Retention Opportunity – `KeepSubscriptionStep`:** If the user is still searching for a job (and is assigned to Variant B), we now present a tailored downsell/discount offer before the survey, creating an additional chance to keep them subscribed.
  - **Adaptive Survey Logic:** The `SurveyStep` and `ReasonStep` components now conditionally show questions and offers based on the `userHasFoundJob` flag, ensuring relevance and shortening the flow when appropriate.
- **Thought Process:** Rather than building the entire form at once, we developed it step-by-step, ensuring each part was functional and polished before moving to the next. This iterative approach allowed for continuous refinement of the UI and the underlying state management logic, which was encapsulated in the `useCancellationFlow` custom hook.

### 3. A/B Testing & Business Logic

With the core flow in place, the focus shifted to implementing the A/B testing requirement for the downsell offer.

- **Actions Taken:** A deterministic `useABTesting` hook was created to assign users to a variant based on their ID, with the result being stored in `localStorage` for consistency. The cancellation flow was then adapted to conditionally render the "Variant B" downsell offer and handle the associated user choices.
- **Thought Process:** The goal was to create a seamless integration of the A/B test without disrupting the existing flow. By handling the logic within the custom hooks, we kept the component structure clean and avoided cluttering the UI with conditional rendering logic.

### 4. Hardening, Debugging, and Production Readiness

The final phase of the project was the most challenging and, ultimately, the most rewarding. Deploying to a live Vercel environment revealed a series of critical, production-only issues.

- **Challenges & Actions Taken:**
  1.  We first encountered a `Missing SUPABASE_SERVICE_ROLE_KEY` warning, which we resolved by refactoring the Supabase client initialization to be server-only.
  2.  This led to a `401 Unauthorized` error on all database requests in production. Through systematic debugging—logging environment variables and analyzing network requests—we confirmed that the API keys were being correctly loaded.
  3.  This pointed to the final culprit: **Row-Level Security (RLS)**. Our production database had RLS enabled by default, but we were missing the necessary policies to allow the application to read or write data. We systematically added the required `SELECT`, `INSERT`, and `UPDATE` policies for both the `subscriptions` and `cancellations` tables.
  4.  To ensure consistent behavior for all users regardless of their location, we proactively refactored our date calculation logic to be based entirely on UTC. This prevents timezone-related bugs, such as incorrectly calculating the number of days remaining on a subscription, and enhances the application's reliability.
- **Achievement:** Successfully diagnosing and resolving these environment-specific issues was a major achievement. It demonstrated a deep understanding of the full stack, from front-end code to back-end security policies, and resulted in a secure, robust, and correctly configured production application.

This journey—from UI implementation to back-end security debugging—encapsulates the end-to-end process of building a modern, production-ready web application.

## Recent Enhancements & Security Hardening (July 2025)

### 1. Bug-fixes & Data-integrity

- **ReasonStep free-text support** – introduced `handleTextDetailChange` so non-numeric details (e.g. “Hiring freeze”) are captured and persisted.
- **Fresh-state Promise execution** –
  - `confirmCancellation` now receives the current `cancellationData` object as a parameter, eliminating stale-closure issues.
  - The shared _Continue_ button creates a new anonymous `onClick` on every render, guaranteeing it references the latest state.
- **Downsell branch parity** – `processDownsellAcceptance` now forwards **all** survey & reason fields to `createCancellation`, ensuring the discount path records the same analytics as the regular cancellation flow.

### 2. Database utilities

- **Reset script** – quick wipe for demos:
  ```sql
  TRUNCATE TABLE cancellations;
  UPDATE subscriptions
     SET monthly_price = original_monthly_price,
         status        = 'active';
  ```
- **Column-order views** – created `vw_cancellations_ordered`, `vw_subscriptions_ordered`, and `vw_users_ordered` to present data in the exact order users complete the flow (id → meta → discount → reason → survey → visa).

### 3. Additional Security Layers Now Active

1. **RLS "service-only" policy** – strictly enforced in production; the public anon key is explicitly blocked from accessing `cancellations` and `subscriptions` tables. Only server-side API routes using the `service_role` key can access data. See `scripts/verify-rls.sql` for verification.
2. **CHECK constraints** – live in the database, preventing oversized text and negative/zero discount prices:
   ```sql
   ALTER TABLE cancellations
     ADD CONSTRAINT chk_reason_len        CHECK (char_length(reason)  <= 500),
     ADD CONSTRAINT chk_feedback_len      CHECK (char_length(feedback) <= 2000),
     ADD CONSTRAINT chk_discount_positive CHECK (offered_discount_price IS NULL
                                                OR offered_discount_price > 0);
   ```
3. **Immutable audit columns** – `created_at` is locked by trigger; `updated_at` auto-stamps on every UPDATE, providing a tamper-evident audit trail.
4. **CSP header & basic rate-limiting** are now shipped in `next.config.ts` and the Vercel Edge middleware.

### 4. Why two discount columns?

| Column                                | Purpose                                                                                                                                                         |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `accepted_downsell` (bool)            | Records the user’s decision – `true` only when they click **Get 50 % off**.                                                                                     |
| `offered_discount_price` (int, cents) | Stores the _exact_ price shown (e.g. 1250 cents for $12.50). Enables future A/B tests with varying percentages and clean analytics, even for users who decline. |

### 5. Status lifecycle recap

- **active** → normal billing.
- **pending_cancellation** → user has cancelled but keeps access until `current_period_end`; can still reactivate.
- **cancelled** → nightly job flips pending rows once the grace period elapses.

These updates close data-loss gaps, tighten security, and provide operational scripts that make the demo repeatable while moving the codebase closer to production readiness.

### 6. Server-Side API Architecture (No Client-Side Database Access)

Even though the app provides a SPA-style experience, **every database interaction happens through Next.js API routes** (`/app/api/*`), never directly from the browser. The client-side code calls these API routes via standard `fetch()` requests.

**Architecture:**

- **API Routes** (`/app/api/subscriptions/*`, `/app/api/cancellations/*`) handle all database operations
- **Server-side Supabase client** uses `getSupabaseAdmin()` with `service_role` key (never exposed to browser)
- **Client-side service layer** (`cancellationService.ts`) makes HTTP requests to API routes
- **RLS policies** enforce that only `service_role` can access business tables

**Why This Approach:**

1. **Keep the `service_role` key secret** – it bypasses RLS; exposing it via JS would grant every visitor DBA rights. By using API routes, the key stays in server environment variables and never ships to the browser.
2. **RLS enforcement** – the public `anon` key is locked out entirely. Only server-side code with `service_role` can access data, proving RLS is actually enforced.
3. **Hosted demo works** – reviewers can interact with the live Supabase database through the deployed Vercel application without needing to run Supabase locally.
4. **Smaller bundle** – no Supabase client library in the browser bundle; the modal feels instant.
5. **Unified error handling** – promises resolve/reject once on the server, feeding back clean UI state.
6. **Future-proof** – when auth is introduced, we can swap service-role calls for user-scoped RPCs without rewriting the front-end.

**Verification:**

- Run `scripts/verify-rls.sql` to prove `anon` role cannot access data
- Check browser DevTools Network tab: all database calls go to `/api/*` routes, never directly to Supabase
- Inspect API route code: all use `getSupabaseAdmin()` with `service_role` key

In short, this architecture keeps secrets safe, proves RLS is enforced, and allows reviewers to interact with real data through the hosted application.

### 7. Comprehensive User Feedback System (Toast Notifications)

To deliver on the promise that "users get clean feedback when anything fails," we implemented a complete toast notification system using Sonner that provides immediate, contextual feedback for every user action.

**Implementation highlights:**

- **Styled to match design system** – custom colors, fonts, and spacing that align with the existing component library (`#8952fc` primary, `#4ABF71` success, etc.)
- **Positioned top-center** with 4-second duration and close buttons for optimal user control
- **Network-aware error handling** – distinguishes between timeout, connectivity, and database errors with specific, actionable messages

**Coverage across the entire flow:**

1. **Success notifications:**
   - Subscription cancellation completed with access period details
   - Discount application with new pricing confirmation
2. **Validation feedback:**
   - Survey completion requirements ("Mind letting us know why you're cancelling?")
   - Reason selection prompts ("Please select a reason to help us understand")
3. **Network & database errors:**
   - Connection timeouts: "Database connection timeout. Please check your internet connection"
   - General database failures: "Failed to save your cancellation request"
   - Discount application issues: "Your discount could not be applied"
4. **UX protection:**
   - Progress loss warning when closing modal with unsaved data: "Your answers will be lost. You can restart anytime"

**Technical implementation:**

- Toast calls integrated at the service layer (`cancellationService.ts`) for database operation feedback
- Hook layer (`useCancellationFlow.ts`) handles business logic success/error states
- Component layer validates user input and provides immediate feedback
- Centralized error message function (`getErrorMessage`) provides consistent, helpful error descriptions based on error type

This system ensures no user action goes unacknowledged, and every error scenario provides clear, actionable guidance—making the statement "users get clean feedback when anything fails" demonstrably true.

## Current status (Jan 2026)

- All automated tests are green: unit, component, and Playwright E2E.
- Playwright E2E now covers 8 scenarios: full Variant B branching (job found vs not found, accept/decline downsell, reason flow) plus the linear Variant A flow and subscription refresh behaviors.
- Variant B has more cases because it includes downsell + job-status branching; Variant A is a single linear path.
- E2E runs are fully mocked via Playwright route handlers for Supabase REST calls, so they are deterministic and do not require a live Supabase instance.
- Jest unit/component tests cover hooks (`useABTesting`, `useCancellationFlow`), services (`cancellationService`), and the key UI steps (`CancellationSurveyModal`, `InitialStep`, `ReasonStep`).

## Testing

The project includes comprehensive test coverage across three layers:

### Test Structure

- **Unit Tests** (`src/__tests__/unit/`): Test business logic, hooks, and service functions

  - `useABTesting.test.ts` - A/B variant assignment and localStorage persistence
  - `useCancellationFlow.test.ts` - Flow state management, step transitions, and error handling
  - `cancellationService.test.ts` - Input validation, sanitization, and date calculations

- **Component Tests** (`src/__tests__/components/`): Test React components with React Testing Library

  - `CancellationSurveyModal.test.tsx` - Modal rendering and basic interactions
  - `InitialStep.test.tsx` - Initial step user interactions
  - `ReasonStep.test.tsx` - Reason selection, detail input, and discount offer logic

- **E2E Tests** (`e2e/`): Full user flow tests with Playwright
  - `cancellation-flow.spec.ts` - Complete cancellation flows for Variant A and B, including downsell accept/decline paths, survey completion, reason entry, and subscription refresh behaviors

### Running Tests

```bash
# Run all unit and component tests
npm test

# Run tests in watch mode during development
npm run test:watch

# Generate coverage report
npm run test:coverage

# Run E2E tests (requires dev server running)
npm run test:e2e

# Run E2E tests with UI mode
npm run test:e2e:ui
```

### Test Setup

Tests use:

- **Jest** for unit and component testing with jsdom environment
- **React Testing Library** for component testing with user-centric queries
- **MSW (Mock Service Worker)** for API mocking in unit/component tests
- **Playwright** for end-to-end browser testing

Test fixtures and mocks are located in `tests/fixtures/` and `tests/msw/`.

### Test Coverage Goals

- **Unit Tests**: Cover all business logic, validation, and state management
- **Component Tests**: Verify UI interactions, form validation, and user feedback
- **E2E Tests**: Validate complete user flows including A/B test variants

All tests are designed to be deterministic and avoid flakiness through MSW mocking (unit/component) and Playwright route mocking (E2E), plus explicit waits for UI state (collapsible transitions, button enablement).
