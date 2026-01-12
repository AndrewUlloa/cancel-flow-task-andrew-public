# Animation Guiding Principles

This document outlines the principles and implementation details of animations within the Migrate Mate application. It's intended to guide front-end engineers in creating a consistent, fluid, and delightful user experience.

## Core Philosophy: Simplicity, Fluidity, and Delight

Our animation strategy is rooted in three core principles of Human-Computer Interaction (HCI):

- **Simplicity (Progressive Disclosure):** We avoid overwhelming users by presenting complex information all at once. Instead, we use a multi-step approach, revealing information and input fields progressively. Animations play a crucial role in this by smoothly transitioning between states and guiding the user's focus.
- **Fluidity (Seamless Transitions):** We use `framer-motion` to create a sense of fluidity throughout the application. Instead of jarring page reloads or abrupt element appearances, we use gentle, purposeful animations to create a cohesive and polished experience.
- **Delight & Feedback:** We believe that even in a negative flow like subscription cancellation, small details matter. Micro-interactions, such as button states, hover effects, and animated feedback, provide delight and immediate feedback to the user, making the experience feel more responsive and engaging.

## Implementation Details

We use `framer-motion` as our primary animation library, leveraging its power to create declarative and performant animations.

### Layered Animations in Modals

Our modals employ a layered animation strategy to create a sense of depth and visual hierarchy. This is best exemplified in the `ModalLayout` component (`src/components/cancellation/layouts/ModalLayout.tsx`). The layers are animated in a staggered sequence to create a smooth, orchestrated entrance.

1.  **Backdrop:** The modal's backdrop fades in with a blur effect, immediately drawing the user's attention to the modal.
2.  **Modal Container:** The modal container itself animates in with a combination of opacity, scale, and vertical translation, making it feel like it's "popping" into view.
3.  **Inner Content:** The content within the modal fades in with a slight vertical translation, staggered slightly after the container animation. This creates a subtle "settling" effect.

Here is the code that implements this layered animation:

```typescript
// src/components/cancellation/layouts/ModalLayout.tsx

const backdropVariants = {
  hidden: { opacity: 0, backdropFilter: 'blur(0px)' },
  visible: { opacity: 1, backdropFilter: 'blur(12px)' }
};

const modalContentVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 10 }, // start slightly lower & smaller
  visible: { opacity: 1, scale: 1, y: 0 },    // settle into place
  exit: { opacity: 0, scale: 0.95, y: 10 },    // mirror enter on exit
};

const innerContentVariants = {
  hidden: { opacity: 0, y: 5 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 5 },
};

// ...

<motion.div
  className='absolute inset-0 bg-black/50'
  variants={backdropVariants}
  initial='hidden'
  animate='visible'
  exit='hidden'
  transition={{ duration: 0.2, ease: 'easeOut' }}
/>

<motion.div
  className={/* ... */}
  layout
  variants={modalContentVariants}
  initial='hidden'
  animate='visible'
  exit='exit'
  transition={{ duration: 0.2, ease: 'easeOut' }}
>
  {/* ... */}
  <motion.div
    className='p-3 sm:p-5'
    variants={innerContentVariants}
    initial='hidden'
    animate='visible'
  exit='exit'
    transition={{ duration: 0.12, ease: 'easeOut', delay: 0.06 }}
  >
    {children}
  </motion.div>
</motion.div>
```

This layering of animations creates a polished and professional feel, guiding the user's eye and making the modal's appearance feel intentional.

### Step Transitions in Multi-Step Flows

In our multi-step flows, like the cancellation survey, we use animations to provide a clear sense of progression. The `CancellationSurveyModal` component (`src/components/cancellation/CancellationSurveyModal.tsx`) orchestrates these transitions using a combination of a cross-fade with a subtle scale effect.

- **Cross-fade + Scale:** When transitioning between steps, the exiting step fades out while scaling up slightly, and the entering step fades in while scaling up from a slightly smaller size. This creates a smooth and dynamic transition that avoids a harsh "cut" between steps.
- **`AnimatePresence`:** We use `AnimatePresence` with `mode="popLayout"` to ensure that exiting elements animate out before new elements animate in, preventing visual jarring.

Here is the code that implements the step transitions:

```typescript
// src/components/cancellation/CancellationSurveyModal.tsx

const stepVariants = {
  hidden: (custom: { isInitialRender: boolean }) => ({
    opacity: 0,
    scale: custom.isInitialRender ? 1 : 0.95,
  }),
  visible: {
    opacity: 1,
    scale: 1,
  },
  exit: {
    opacity: 0,
    scale: 1.05,
  },
};

// ...

<AnimatePresence mode="popLayout" custom={{ direction, view, isInitialRender }}>
  <motion.div
    layout
    key={view}
    custom={{ direction, view, isInitialRender }}
    variants={stepVariants}
    initial="hidden"
    animate="visible"
    exit="exit"
    transition={{
      type: "tween",
      duration: 0.2,
      ease: "easeOut",
    }}
  >
    {/* ... step content ... */}
  </motion.div>
</AnimatePresence>;
```

### Component-Level Animations

We also use animations at the component level to provide feedback and delight.

- **Reason Step (`src/components/cancellation/steps/ReasonStep.tsx`):**

  - When a user selects a cancellation reason, the other options animate out, and a detail input form animates in. This focuses the user's attention on the next required action.
  - When a user deselects a reason, the detail input form animates out, and the reason options animate back in, providing a clear visual reversal of the action.

- **Profile Card (`src/components/profile/ProfileCard.tsx`):**

  - When a user successfully reactivates their subscription, a success message animates in with a "bouncy" scale effect on the checkmark icon. This provides a moment of delight and clear, positive feedback.

  ```typescript
  // src/components/profile/ProfileCard.tsx

  <motion.svg
    // ...
    initial={{ scale: 0 }}
    animate={{ scale: [0, 1.2, 1] }}
    transition={{ delay: 0.1, duration: 0.5, ease: 'easeOut' }}
  >
  ```

### Atomic Animations

Even the smallest elements are animated to contribute to the overall feeling of fluidity.

- **Progress Pills:** In the modal header, the progress pills fill in with a smooth animation, providing a clear and visually pleasing indication of the user's progress.

## Timing and Easing

The timing and easing of our animations are carefully chosen to feel natural and responsive.

- **Duration:** Most animations have a duration of 0.2 to 0.4 seconds. This is fast enough to not feel sluggish, but slow enough to be clearly perceived.
- **Easing:** We primarily use `easeOut` easing, which starts fast and slows down at the end. This creates a natural-feeling deceleration and prevents a "jerky" stop. For more complex animations, like the bouncy success icon, we use custom easing curves to achieve the desired effect.

## Guiding Principles for New Animations

When creating new animations, please adhere to the following principles:

1.  **Purposeful:** Every animation should have a clear purpose, whether it's to guide the user, provide feedback, or enhance the feeling of fluidity. Avoid animations that are purely decorative or distracting.
2.  **Consistent:** New animations should be consistent with the existing animation language in terms of timing, easing, and style.
3.  **Performant:** Animations should be performant and not cause jank or stuttering. Use `framer-motion`'s hardware-accelerated properties (`opacity`, `transform`, etc.) whenever possible.
4.  **Subtle:** Animations should be subtle and not overly dramatic. The goal is to enhance the user experience, not to distract from it.

By following these principles, we can ensure that our application's animations remain a powerful tool for creating a high-quality user experience.
