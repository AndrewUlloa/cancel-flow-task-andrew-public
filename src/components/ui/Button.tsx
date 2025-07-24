import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

// Portal 2.0-style Animation Configurations
const PortalAnimations = {
  spring: {
    type: "spring" as const,
    damping: 20,
    stiffness: 300,
    mass: 0.8,
  },
  smooth: {
    type: "tween" as const,
    duration: 0.4,
    ease: [0.25, 0.1, 0.25, 1] as const,
  },
  bounce: {
    type: "spring" as const,
    damping: 12,
    stiffness: 400,
    mass: 0.5,
  },
  gentle: {
    type: "spring" as const,
    damping: 25,
    stiffness: 200,
    mass: 1,
  },
} as const;

const buttonVariants = cva(
  'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
        primary: 'bg-[#8952fc] text-white hover:bg-[#7b40fc] shadow-sm',
        secondary: 'bg-white border border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 shadow-sm',
        danger: 'bg-white border border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 shadow-sm',
        ghost: 'text-gray-700 hover:bg-gray-100'
      },
      size: {
        sm: 'px-3 py-2 text-sm',
        md: 'px-3 py-2.5 text-sm min-w-[80px] sm:px-4 sm:py-3',
        lg: 'px-6 py-4 text-base'
      }
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md'
    }
  }
);

interface ButtonProps 
  extends Omit<HTMLMotionProps<"button">, "transition">,
    VariantProps<typeof buttonVariants> {
  isLoading?: boolean;
  children: React.ReactNode;
  portalId?: string;
  animationType?: keyof typeof PortalAnimations;
  enableHover?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className, 
    variant, 
    size, 
    isLoading = false, 
    disabled, 
    children, 
    portalId,
    animationType = 'bounce',
    enableHover = true,
    ...props 
  }, ref) => {
    const motionProps = portalId ? {
      layoutId: portalId,
      transition: PortalAnimations[animationType],
      whileHover: enableHover ? { scale: 1.02 } : undefined,
      whileTap: { scale: 0.98 },
      ...props
    } : {
      whileHover: enableHover ? { scale: 1.02 } : undefined,
      whileTap: { scale: 0.98 },
      transition: PortalAnimations.gentle,
      ...props
    };

    return (
      <motion.button
        className={cn(buttonVariants({ variant, size, className }))}
        disabled={disabled || isLoading}
        ref={ref}
        {...motionProps}
      >
        {isLoading && (
          <motion.svg 
            className="animate-spin -ml-1 mr-2 h-4 w-4" 
            fill="none" 
            viewBox="0 0 24 24"
            initial={{ opacity: 0, rotate: 0 }}
            animate={{ opacity: 1, rotate: 360 }}
            transition={{ duration: 0.3 }}
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </motion.svg>
        )}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';

export { buttonVariants, PortalAnimations };
export default Button; 