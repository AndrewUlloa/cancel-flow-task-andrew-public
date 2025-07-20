# Migrate Mate - Subscription Cancellation Flow

This project implements a comprehensive and secure subscription cancellation flow for Migrate Mate. It was built as a demonstration of front-end development skills, covering UI/UX implementation from a Figma design, complex state management, A/B testing, and robust security practices with a Supabase back-end.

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

The primary security mechanism is Supabase's Row-Level Security (RLS). RLS is enabled on the production database to ensure that data is not exposed or manipulated without authorization. We implemented permissive `SELECT`, `INSERT`, and `UPDATE` policies for the `subscriptions` and `cancellations` tables, which would be tightened in a real-world application with user authentication to ensure users can only access their own data.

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
