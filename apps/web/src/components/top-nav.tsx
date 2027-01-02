"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/components/auth-gate";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/leads", label: "Leads" },
  { href: "/brain", label: "Brain" },
  { href: "/bookings", label: "Bookings" },
  { href: "/decisions", label: "Decisions" },
];

export function TopNav() {
  const pathname = usePathname();
  return (
    <nav className="sticky top-4 z-20 flex flex-wrap items-center justify-center gap-2 rounded-full border border-line bg-ink-900/85 p-2 shadow-lg backdrop-blur">
      {LINKS.map((link) => {
        const active = pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            className={
              active
                ? "rounded-full bg-live px-4 py-2 text-sm font-semibold text-ink-950"
                : "rounded-full px-4 py-2 text-sm text-muted transition hover:bg-ink-800 hover:text-paper"
            }
          >
            {link.label}
          </Link>
        );
      })}
      <LogoutButton />
    </nav>
  );
}
