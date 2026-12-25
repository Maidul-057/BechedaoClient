"use client";

import { ChevronDown, LayoutDashboard, LogOut, Menu, Package, Search, Settings, Tag, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Avatar } from "@/components/ui/avatar";
import { useSession } from "@/lib/auth-client";
import { dashboardHome, ordersPath } from "@/lib/format";
import { Logo } from "./logo";
import { NotificationBell } from "./notification-bell";
import { useLogout } from "./use-logout";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, isPending } = useSession();
  const [openOn, setOpenOn] = useState<string | null>(null);
  // Tied to the path it was opened on, so following any link closes it.
  const isOpen = openOn === pathname;

  return (
    <header className="sticky top-0 z-40 border-b border-base-300 bg-base-100">
      <div className="shell flex h-16 items-center gap-3">
        <button
          type="button"
          className="btn btn-ghost btn-square -ml-2 lg:hidden"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? "Close menu" : "Open menu"}
          onClick={() => setOpenOn(isOpen ? null : pathname)}
        >
          {isOpen ? <X className="size-6" aria-hidden /> : <Menu className="size-6" aria-hidden />}
        </button>
        <Logo />
        <NavLinks className="ml-3 hidden gap-0.5 lg:flex" />
        <SearchBox className="ml-auto hidden w-full max-w-60 md:block" />
        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          {isPending ? (
            <span className="skeleton h-10 w-24" aria-label="Loading account" />
          ) : session ? (
            <>
              <NotificationBell />
              <AccountMenu />
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost hidden sm:inline-flex">
                Login
              </Link>
              <Link href="/register" className="btn btn-primary">
                Register
              </Link>
            </>
          )}
        </div>
      </div>

      {isOpen && (
        <div id="mobile-menu" className="border-t border-base-300 bg-base-100 lg:hidden">
          <div className="shell space-y-4 py-4">
            <SearchBox className="md:hidden" />
            <NavLinks className="flex-col" />
            {!session && !isPending && (
              <Link href="/login" className="btn btn-outline btn-primary w-full sm:hidden">
                Login
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

function NavLinks({ className }: { className: string }) {
  const pathname = usePathname();
  return (
    <nav className={`flex ${className}`} aria-label="Main">
      {LINKS.map(({ href, label }) => {
        const isActive = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`rounded-field px-3 py-2 text-[0.95rem] font-medium whitespace-nowrap transition-colors hover:bg-base-200 ${isActive ? "text-primary" : ""}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

function SearchBox({ className = "" }: { className?: string }) {
  const router = useRouter();
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = String(new FormData(event.currentTarget).get("search")).trim();
    router.push(text ? `/listings?search=${encodeURIComponent(text)}` : "/listings");
  }
  return (
    <form role="search" onSubmit={submit} className={className}>
      <label className="input w-full bg-base-200">
        <Search className="size-4 shrink-0 text-muted" aria-hidden />
        <input type="search" name="search" placeholder="Search products" aria-label="Search products" maxLength={100} />
      </label>
    </form>
  );
}

function AccountMenu() {
  const { data: session } = useSession();
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();
  const logout = useLogout();

  useEffect(() => {
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return;
      if (event instanceof MouseEvent && ref.current?.contains(event.target as Node)) return;
      ref.current?.removeAttribute("open");
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }, []);
  useEffect(() => {
    ref.current?.removeAttribute("open");
  }, [pathname]);

  if (!session) return null;
  const { name, email, image, role } = session.user;
  const home = dashboardHome(role);
  const items = [
    { href: home, label: "Dashboard", icon: LayoutDashboard },
    ...(role === "seller" ? [{ href: "/dashboard/seller/listings", label: "My Listings", icon: Tag }] : []),
    ...(role === "admin"
      ? [{ href: "/dashboard/admin/orders", label: "Manage Orders", icon: Package }]
      : [{ href: ordersPath(role), label: "My Orders", icon: Package }]),
    { href: `${home}/profile`, label: "Profile Settings", icon: Settings },
  ];

  return (
    <details ref={ref} className="relative">
      <summary className="flex cursor-pointer list-none items-center gap-1 rounded-full p-1 pr-2 hover:bg-base-200 [&::-webkit-details-marker]:hidden">
        <Avatar name={name} src={image} size={36} />
        <ChevronDown className="size-4 text-muted" aria-hidden />
        <span className="sr-only">Account menu</span>
      </summary>
      <div className="absolute right-0 z-50 mt-2 w-60 rounded-box border border-base-300 bg-base-100 p-2 shadow-card">
        <div className="border-b border-base-300 px-3 pt-1 pb-3">
          <p className="truncate font-semibold">{name}</p>
          <p className="truncate text-sm text-muted">{email}</p>
        </div>
        <ul className="pt-2">
          {items.map(({ href, label, icon: Icon }) => (
            <li key={label}>
              <Link href={href} className="flex items-center gap-3 rounded-field px-3 py-2 hover:bg-base-200">
                <Icon className="size-4 text-muted" aria-hidden /> {label}
              </Link>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={logout}
              className="flex w-full cursor-pointer items-center gap-3 rounded-field px-3 py-2 text-left text-error hover:bg-error/10"
            >
              <LogOut className="size-4" aria-hidden /> Logout
            </button>
          </li>
        </ul>
      </div>
    </details>
  );
}
