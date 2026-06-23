import React from "react";
import clsx from "clsx";

export function Card({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <div className={clsx("bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg shadow-sm", className)}>
      {children}
    </div>
  );
}

export function CardHeader({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <div className={clsx("px-6 py-4 border-b border-[var(--color-border)]", className)}>
      {children}
    </div>
  );
}

export function CardTitle({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <h3 className={clsx("text-lg font-semibold leading-6 text-[var(--color-text)]", className)}>
      {children}
    </h3>
  );
}

export function CardContent({ className, children }: { className?: string, children: React.ReactNode }) {
  return (
    <div className={clsx("px-6 py-4", className)}>
      {children}
    </div>
  );
}
