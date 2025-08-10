/**
 * Production-Grade Button Component
 * Pixel-perfect implementation with comprehensive state management
 * Follows Apple design principles: clarity, elegance, simplicity
 */

import React, { forwardRef, ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/* 
 * Button Variant System
 * Implements systematic design language with intentional color choices
 */
const buttonVariants = {
  variant: {
    // Primary: High-contrast, attention-grabbing for main actions
    primary: "bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/95 shadow-sm hover:shadow-md focus-visible:ring-primary",
    
    // Secondary: Subtle, professional for supporting actions  
    secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border shadow-sm hover:shadow",
    
    // Ghost: Minimal, clean for tertiary actions
    ghost: "hover:bg-accent hover:text-accent-foreground focus-visible:ring-accent",
    
    // Destructive: Clear danger indication with proper accessibility
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm hover:shadow-md focus-visible:ring-destructive",
    
    // Outline: Professional border treatment
    outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring"
  },
  size: {
    // Proportional sizing following 8px grid system
    sm: "h-8 px-3 text-xs font-medium",        // Compact UI elements
    md: "h-10 px-4 py-2 text-sm font-medium", // Standard interactions  
    lg: "h-12 px-6 text-base font-medium",    // Prominent CTAs
    xl: "h-14 px-8 text-lg font-medium"       // Hero actions
  }
} as const;

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: keyof typeof buttonVariants.variant;
  size?: keyof typeof buttonVariants.size;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  children: React.ReactNode;
}

/**
 * LoadingSpinner Component
 * Subtle animation following system motion principles
 */
const LoadingSpinner = ({ size = 16 }: { size?: number }) => (
  <svg
    className="animate-spin"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <circle
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeDasharray="31.416"
      strokeDashoffset="15.708"
      className="opacity-25"
    />
    <path
      d="M12 2C6.477 2 2 6.477 2 12"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="opacity-75"
    />
  </svg>
);

/**
 * Production Button Component
 * 
 * Design Philosophy:
 * - Clarity: Clear visual hierarchy and state indication
 * - Elegance: Refined animations and micro-interactions  
 * - Simplicity: Consistent API with sensible defaults
 * 
 * Accessibility Features:
 * - WCAG 2.1 AA compliant color contrast
 * - Keyboard navigation support
 * - Screen reader optimized
 * - Focus management
 */
const ProductionButton = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ 
    className,
    variant = 'primary',
    size = 'md', 
    loading = false,
    disabled,
    leftIcon,
    rightIcon,
    fullWidth = false,
    children,
    ...props 
  }, ref) => {
    
    // Compute dynamic classes based on props
    const baseClasses = cn(
      // Core button foundation
      "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 ease-out",
      
      // Focus management (accessibility)
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      
      // Disabled state handling
      "disabled:pointer-events-none disabled:opacity-50",
      
      // Micro-interaction: subtle scale on press
      "active:scale-[0.98]",
      
      // Apply variant styles
      buttonVariants.variant[variant],
      
      // Apply size styles  
      buttonVariants.size[size],
      
      // Full width modifier
      fullWidth && "w-full",
      
      // Custom className override
      className
    );

    // Icon sizing based on button size
    const getIconSize = () => {
      switch (size) {
        case 'sm': return 14;
        case 'md': return 16; 
        case 'lg': return 18;
        case 'xl': return 20;
        default: return 16;
      }
    };

    const iconSize = getIconSize();

    return (
      <button
        ref={ref}
        className={baseClasses}
        disabled={disabled || loading}
        {...props}
      >
        {/* Loading state: replace left icon with spinner */}
        {loading ? (
          <LoadingSpinner size={iconSize} />
        ) : leftIcon ? (
          <span className="flex-shrink-0" style={{ fontSize: iconSize }}>
            {leftIcon}
          </span>
        ) : null}
        
        {/* Button content with proper spacing */}
        <span className={cn(
          "text-center",
          loading && "opacity-70" // Subtle content dimming during loading
        )}>
          {children}
        </span>
        
        {/* Right icon (not replaced during loading) */}
        {rightIcon && !loading && (
          <span className="flex-shrink-0" style={{ fontSize: iconSize }}>
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

ProductionButton.displayName = 'ProductionButton';

/**
 * Button Group Component
 * For related actions with proper spacing and borders
 */
interface ButtonGroupProps {
  children: React.ReactNode;
  className?: string;
  orientation?: 'horizontal' | 'vertical';
}

const ButtonGroup = ({ 
  children, 
  className,
  orientation = 'horizontal' 
}: ButtonGroupProps) => {
  return (
    <div 
      className={cn(
        "inline-flex",
        orientation === 'horizontal' ? "flex-row" : "flex-col",
        "[&>button:not(:first-child)]:ml-[-1px] [&>button:not(:first-child):not(:last-child)]:rounded-none",
        "[&>button:first-child]:rounded-r-none [&>button:last-child]:rounded-l-none",
        "[&>button]:relative [&>button:focus]:z-10 [&>button:hover]:z-10",
        className
      )}
      role="group"
    >
      {children}
    </div>
  );
};

export { ProductionButton, ButtonGroup, type ButtonProps };