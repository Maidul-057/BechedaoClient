import {
  BadgeCheck, ChartColumn, CreditCard, Heart, LayoutGrid, Package, PlusCircle, Settings, ShoppingBag, Star, Store, Tag, Truck, Users,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

export const USER_NAV: NavItem[] = [
  { href: "/dashboard/user", label: "Overview", icon: ChartColumn },
  { href: "/dashboard/user/orders", label: "My Orders", icon: Package },
  { href: "/dashboard/user/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/user/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/user/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/user/become-seller", label: "Become a Seller", icon: Store },
  { href: "/dashboard/user/profile", label: "Profile", icon: Settings },
];

/** What a seller can use before approval. */
export const PENDING_SELLER_NAV: NavItem[] = [
  { href: "/dashboard/seller", label: "Seller Status", icon: BadgeCheck },
  { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag },
  { href: "/dashboard/seller/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/seller/profile", label: "Profile", icon: Settings },
];

export const SELLER_NAV: NavItem[] = [
  { href: "/dashboard/seller", label: "Overview", icon: ChartColumn },
  { href: "/dashboard/seller/listings", label: "My Listings", icon: Tag },
  { href: "/dashboard/seller/listings/create", label: "Create Listing", icon: PlusCircle },
  { href: "/dashboard/seller/sales", label: "My Sales", icon: Truck },
  { href: "/dashboard/seller/payments", label: "Payments", icon: CreditCard },
  { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
  { href: "/dashboard/seller/purchases", label: "My Purchases", icon: ShoppingBag },
  { href: "/dashboard/seller/wishlist", label: "Wishlist", icon: Heart },
  { href: "/dashboard/seller/profile", label: "Profile", icon: Settings },
];

export const ADMIN_NAV: NavItem[] = [
  { href: "/dashboard/admin", label: "Overview", icon: ChartColumn },
  { href: "/dashboard/admin/users", label: "Users", icon: Users },
  { href: "/dashboard/admin/sellers", label: "Sellers", icon: BadgeCheck },
  { href: "/dashboard/admin/listings", label: "Listings", icon: Tag },
  { href: "/dashboard/admin/categories", label: "Categories", icon: LayoutGrid },
  { href: "/dashboard/admin/orders", label: "Orders", icon: Package },
  { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
  { href: "/dashboard/admin/reviews", label: "Reviews", icon: Star },
  { href: "/dashboard/admin/profile", label: "Profile", icon: Settings },
];
