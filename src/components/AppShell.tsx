"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "./ThemeSelector";

const NAV = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/add", label: "Add Concert" },
  { href: "/concerts", label: "My Concerts" },
  { href: "/bucket-list", label: "Bucket List" },
  { href: "/upcoming", label: "Upcoming Concerts" },
  { href: "/buy-tickets", label: "Buy Tickets" },
  { href: "/concert-stats", label: "Concert Stats" },
] as const;

export function AppShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="navbar bg-base-100 shadow-md px-4 lg:px-8">
        <div className="flex-1 flex flex-col items-start gap-0.5">
          <span className="text-xl font-bold tracking-tight">
            Concert Cost Tracker
          </span>
          <span className="text-xs sm:text-sm text-base-content/70 max-w-md">
            See what you spend, how much fun you had, and which shows were the
            best bang for your buck.
          </span>
        </div>
        <div className="flex-none flex flex-col sm:flex-row items-end sm:items-center gap-2">
          <ThemeSelector />
          <div className="text-right text-sm">
            <p className="text-base-content/60">Signed in as</p>
            <p className="font-medium truncate max-w-[12rem]">{userEmail}</p>
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <nav className="bg-base-100 border-b border-base-300 px-4 lg:px-8">
        <div role="tablist" className="tabs tabs-boxed bg-transparent gap-1 py-2 flex-wrap">
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              role="tab"
              className={`tab ${pathname === href ? "tab-active" : ""}`}
            >
              {label}
            </Link>
          ))}
        </div>
      </nav>

      <main className="flex-1 container mx-auto px-4 py-6 lg:py-8 max-w-6xl">
        {children}
      </main>
    </div>
  );
}
