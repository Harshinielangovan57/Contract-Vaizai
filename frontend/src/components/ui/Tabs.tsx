"use client";

import React, { useState } from "react";
import clsx from "clsx";

interface TabsProps {
  tabs: string[];
  activeTab: string;
  onChange: (tab: string) => void;
  className?: string;
}

export function Tabs({ tabs, activeTab, onChange, className }: TabsProps) {
  return (
    <div className={clsx("border-b border-[var(--color-border)] flex space-x-6", className)}>
      {tabs.map((tab) => (
        <button
          key={tab}
          className={clsx(
            "py-3 text-sm font-medium border-b-2 transition-colors",
            activeTab === tab
              ? "border-[var(--color-primary)] text-[var(--color-primary)]"
              : "border-transparent text-[var(--color-text-muted)] hover:text-[var(--color-text)] hover:border-[var(--color-border)]"
          )}
          onClick={() => onChange(tab)}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}
