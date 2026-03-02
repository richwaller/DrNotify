"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const nav = [
  { href: "/", label: "Today" },
  { href: "/clinicians", label: "Clinicians" },
  { href: "/trends", label: "Trends" },
  { href: "/settings", label: "Settings" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-56 shrink-0 flex flex-col h-screen rounded-r-xl bg-gradient-to-b from-primary-400 via-primary-600 to-primary-900">
      <div className="p-5 border-b border-white/10">
        <Link href="/" className="block">
          <span className="text-lg font-semibold text-white tracking-tight">
            DrNotify
          </span>
        </Link>
        <p className="text-xs text-white/80 mt-1">Smart Patient Management</p>
      </div>
      <nav className="flex-1 p-3 flex flex-col gap-0.5">
        {nav.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={true}
              className="relative flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors rounded-lg"
            >
              {isActive && (
                <>
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-6 rounded-full bg-white/90" />
                  <span className="absolute inset-0 rounded-lg bg-brand-active" />
                </>
              )}
              <span
                className={`relative z-10 flex items-center gap-3 text-white ${
                  isActive ? "font-semibold" : "opacity-90 hover:opacity-100"
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
