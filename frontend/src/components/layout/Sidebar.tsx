"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  FileText, 
  UploadCloud, 
  AlertTriangle, 
  CalendarClock, 
  Settings,
  Scale
} from "lucide-react";
import clsx from "clsx";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Repository", href: "/contracts", icon: FileText },
  { name: "Upload Contract", href: "/upload", icon: UploadCloud },
  { name: "Risk Review", href: "/risk-review", icon: AlertTriangle },
  { name: "Obligations", href: "/obligations", icon: CalendarClock },
  { name: "Compare", href: "/compare", icon: Scale },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <div className="w-64 h-full bg-[var(--color-surface)] border-r border-[var(--color-border)] flex flex-col">
      <div className="h-16 flex items-center px-6 border-b border-[var(--color-border)]">
        <Scale className="w-6 h-6 text-[var(--color-primary)] mr-3" />
        <span className="font-bold text-lg">LegalIntel</span>
      </div>
      
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={clsx(
                  "flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors",
                  isActive 
                    ? "bg-[var(--color-primary)] text-white" 
                    : "text-[var(--color-text-muted)] hover:bg-[var(--color-border)] hover:text-[var(--color-text)]"
                )}
              >
                <Icon className={clsx("w-5 h-5 mr-3", isActive ? "text-white" : "text-[var(--color-text-muted)]")} />
                {item.name}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-[var(--color-border)]">
        <Link
          href="/settings"
          className="flex items-center px-3 py-2 text-sm font-medium rounded-md text-[var(--color-text-muted)] hover:bg-[var(--color-border)] hover:text-[var(--color-text)] transition-colors"
        >
          <Settings className="w-5 h-5 mr-3" />
          Settings
        </Link>
      </div>
    </div>
  );
}
