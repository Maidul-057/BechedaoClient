"use client";

import { ArrowLeft, LogOut, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { NotificationBell } from "@/components/layout/notification-bell";
import { useLogout } from "@/components/layout/use-logout";
import { Avatar } from "@/components/ui/avatar";
import { useSession } from "@/lib/auth-client";
import { ADMIN_NAV, PENDING_SELLER_NAV, SELLER_NAV, USER_NAV } from "./nav";

const NAVS = { user: USER_NAV, seller: SELLER_NAV, "pending-seller": PENDING_SELLER_NAV, admin: ADMIN_NAV };
const TITLES = { user: "Buyer", seller: "Seller", "pending-seller": "Seller", admin: "Admin" };

interface Props {
  kind: keyof typeof NAVS;
  user: { name: string; image?: string | null };
  children: ReactNode;
}

export function DashboardShell({ kind, user: initialUser, children }: Props) {
  const pathname = usePathname();
  const { data: session } = useSession();
  // The server sends the user for the first paint. The live session picks up profile edits.
  const user = session?.user ?? initialUser;
  const [openOn, setOpenOn] = useState<string | null>(null);
  const isOpen = openOn === pathname;
  const logout = useLogout();
  const nav = NAVS[kind];
  // The longest matching link wins, so Create Listing does not also light up My Listings.
  const active = nav.filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`)).sort((a, b) => b.href.length - a.href.length)[0];

  useEffect(() => {
    const close = (event: KeyboardEvent) => event.key === "Escape" && setOpenOn(null);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[16rem_1fr]">
      {isOpen && <div className="fixed inset-0 z-40 bg-neutral/50 lg:hidden" onClick={() => setOpenOn(null)} aria-hidden />}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-neutral text-neutral-content transition-transform lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 lg:visible ${isOpen ? "" : "invisible -translate-x-full"}`}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Logo light />
          <button type="button" className="btn btn-ghost btn-square btn-sm lg:hidden" onClick={() => setOpenOn(null)} aria-label="Close menu">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-3" aria-label="Dashboard">
          <ul className="space-y-1">
            {nav.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active?.href === href ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-field px-3 py-2.5 font-medium transition-colors ${active?.href === href ? "bg-secondary text-secondary-content" : "hover:bg-white/10"}`}
                >
                  <Icon className="size-5" aria-hidden /> {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-1 border-t border-white/10 p-3">
          <Link href="/" className="flex items-center gap-3 rounded-field px-3 py-2.5 hover:bg-white/10">
            <ArrowLeft className="size-5" aria-hidden /> Back to site
          </Link>
          <button type="button" onClick={logout} className="flex w-full cursor-pointer items-center gap-3 rounded-field px-3 py-2.5 hover:bg-white/10">
            <LogOut className="size-5" aria-hidden /> Logout
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-base-300 bg-base-100 px-4 sm:px-6 lg:px-8">
          <button type="button" className="btn btn-ghost btn-square -ml-2 lg:hidden" onClick={() => setOpenOn(pathname)} aria-label="Open menu">
            <Menu className="size-6" aria-hidden />
          </button>
          <p className="font-display text-xl font-bold">{active?.label ?? "Dashboard"}</p>
          <div className="ml-auto flex items-center gap-2">
            <NotificationBell />
            <Link href={nav.at(-1)!.href} className="flex items-center gap-3 rounded-field p-1.5 hover:bg-base-200">
              <Avatar name={user.name} src={user.image} size={36} />
              <span className="hidden text-left leading-tight sm:block">
                <span className="block max-w-40 truncate text-sm font-semibold">{user.name}</span>
                <span className="block text-xs text-muted">{TITLES[kind]}</span>
              </span>
              <span className="sr-only sm:hidden">Profile</span>
            </Link>
          </div>
        </header>
        <main className="w-full flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
