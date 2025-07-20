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

- **Variant Assignment:** When a user enters the cancellation flow for the first time, a simple but deterministic hashing function is used on their user ID to assign them to either **Variant A** (standard flow) or **Variant B** (downsell offer).
- **Persistence:** The assigned variant is stored in the browser's `localStorage`. This ensures that the user has a consistent experience if they leave and re-enter the flow.
- **Tracking:** Upon completion, the assigned variant and the outcome are persisted to the `cancellations` table, allowing for future analysis of the A/B test's performance.
