"use client";

import { Search, Bell, User } from "lucide-react";

export default function TopNav() {
  return (
    <header className="h-16 bg-[var(--color-surface)] border-b border-[var(--color-border)] flex items-center justify-between px-6">
      <div className="flex-1 flex items-center">
        <div className="relative w-full max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-4 w-4 text-[var(--color-text-muted)]" />
          </div>
          <input
            type="text"
            placeholder="Search contracts, clauses, or obligations..."
            className="block w-full pl-10 pr-3 py-2 border border-[var(--color-border)] rounded-md leading-5 bg-[var(--color-background)] placeholder-[var(--color-text-muted)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)] focus:border-[var(--color-primary)] sm:text-sm transition-colors"
          />
        </div>
      </div>
      
      <div className="ml-4 flex items-center space-x-4">
        <button className="p-2 text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors relative">
          <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-[var(--color-danger)] ring-2 ring-[var(--color-surface)]" />
          <Bell className="h-5 w-5" />
        </button>
        
        <div className="flex items-center space-x-2 border-l border-[var(--color-border)] pl-4">
          <div className="h-8 w-8 rounded-full bg-[var(--color-primary)] flex items-center justify-center text-white">
            <User className="h-4 w-4" />
          </div>
          <span className="text-sm font-medium hidden sm:block">Legal Reviewer</span>
        </div>
      </div>
    </header>
  );
}
