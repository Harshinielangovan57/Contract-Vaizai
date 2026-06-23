import React from "react";
import clsx from "clsx";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    const baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none";
    
    const variants = {
      primary: "bg-[var(--color-primary)] text-white hover:bg-[var(--color-primary-hover)] focus:ring-[var(--color-primary)]",
      secondary: "bg-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-text-muted)] hover:text-white focus:ring-[var(--color-text-muted)]",
      outline: "border border-[var(--color-border)] text-[var(--color-text)] hover:bg-[var(--color-border)] focus:ring-[var(--color-text-muted)]",
      danger: "bg-[var(--color-danger)] text-white hover:bg-[#dc2626] focus:ring-[var(--color-danger)]",
      ghost: "bg-transparent text-[var(--color-text)] hover:bg-[var(--color-border)] focus:ring-[var(--color-text-muted)]",
    };

    const sizes = {
      sm: "h-8 px-3 text-xs",
      md: "h-10 px-4 py-2 text-sm",
      lg: "h-12 px-8 py-3 text-base",
    };

    return (
      <button
        ref={ref}
        className={clsx(baseStyles, variants[variant], sizes[size], className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
