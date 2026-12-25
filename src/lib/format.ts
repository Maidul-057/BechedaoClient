import { API_URL } from "./api";
import type { Condition, Role } from "./types";

export const taka = (amount: number) => `৳${amount.toLocaleString("en-US")}`;

/** Short form for charts and stat cards: ৳98.5K, ৳1.2M */
export const compactTaka = (amount: number) =>
  `৳${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(amount)}`;

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Dhaka" });
const timeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
  timeZone: "Asia/Dhaka",
});
export const formatDate = (value: string) => dateFormat.format(new Date(value));
export const formatDateTime = (value: string) => timeFormat.format(new Date(value));

/** "2026-12" to "Dec" */
export const monthName = (month: string) =>
  new Date(`${month}-01T00:00:00Z`).toLocaleString("en-GB", { month: "short", timeZone: "UTC" });

export const CONDITIONS: { value: Condition; label: string; hint: string }[] = [
  { value: "new", label: "New", hint: "Unused" },
  { value: "like-new", label: "Like new", hint: "No visible wear" },
  { value: "used", label: "Used", hint: "Works, normal signs of use" },
  { value: "refurbished", label: "Refurbished", hint: "Repaired or restored" },
];
export const conditionLabel = (value: Condition) => CONDITIONS.find((item) => item.value === value)?.label ?? value;

export const sellerName = (person?: { name: string; businessName?: string | null } | null) =>
  person ? person.businessName || person.name : "Unknown";

/** Uploaded files are stored as a path on the API. Everything else is already a full URL. */
export const mediaUrl = (src: string) => (src.startsWith("/api/uploads/") ? `${API_URL}${src}` : src);

export const dashboardHome = (role?: string | null) =>
  ({ admin: "/dashboard/admin", seller: "/dashboard/seller", user: "/dashboard/user" })[(role as Role) ?? "user"];

/** Where a buyer's orders live. Sellers have them under Purchases. */
export const ordersPath = (role?: string | null) =>
  role === "seller" ? "/dashboard/seller/purchases" : "/dashboard/user/orders";

/** Only allow redirects within this site after login. */
export const safeNext = (next?: string | null) => (next && /^\/(?![/\\])/.test(next) ? next : null);
