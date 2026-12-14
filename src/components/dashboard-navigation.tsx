"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  CalendarDays,
  LayoutDashboard,
  Users,
  UserRound,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Role = "ADMIN" | "MANAGER" | "SALES";

const items = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/activities", label: "Visit activities", icon: CalendarDays },
  { href: "/dashboard/entities", label: "Entities", icon: Building2 },
  { href: "/dashboard/profile", label: "My profile", icon: UserRound },
];

export function DashboardNavigation({ role }: { role: Role }) {
  const pathname = usePathname();
  const navigation = role === "ADMIN"
    ? [...items, { href: "/dashboard/users", label: "User management", icon: Users }]
    : items;

  return (
    <nav aria-label="Workspace navigation" className="grid gap-1">
      {navigation.map(({ href, label, icon: Icon }) => {
        const active = href === "/dashboard"
          ? pathname === href
          : pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-lg border-l-2 px-3 py-2.5 text-sm font-medium transition-colors duration-200",
              active
                ? "border-primary bg-primary/10 text-primary shadow-sm"
                : "border-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground",
            )}
          >
            <Icon
              aria-hidden="true"
              className={cn(
                "size-[18px] shrink-0 transition-transform duration-200 group-hover:scale-110",
                active ? "text-primary" : "text-muted-foreground",
              )}
            />
            <span>{label}</span>
            {active && <span className="ml-auto size-1.5 rounded-full bg-primary" aria-hidden="true" />}
          </Link>
        );
      })}
    </nav>
  );
}
