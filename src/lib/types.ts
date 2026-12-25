export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type Condition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type OrderStatus = "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded";
export type OrderPaymentStatus = "unpaid" | "paid" | "failed" | "refunded";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface Page<T> {
  items: T[];
  page: number;
  total: number;
  totalPages: number;
}

export interface PersonRef {
  _id: string;
  name: string;
  businessName?: string | null;
  profileImage?: string | null;
  email?: string;
  phone?: string | null;
}

export interface Account extends PersonRef {
  email: string;
  address?: string | null;
  role: Role;
  sellerStatus?: SellerStatus | null;
  businessDescription?: string | null;
  isBanned?: boolean;
  isSuspended?: boolean;
  wishlist?: string[];
  createdAt: string;
  orderCount?: number;
  listingCount?: number;
}

export interface Category {
  _id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount?: number;
}

export interface Listing {
  _id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string;
  category?: { _id: string; name: string } | null;
  condition: Condition;
  location: string;
  sellerId: string;
  seller?: PersonRef | null;
  status: ListingStatus;
  rejectionReason?: string | null;
  isFeatured: boolean;
  isHidden?: boolean;
  views: number;
  createdAt: string;
}

export interface Trust {
  rating: number | null;
  reviewCount: number;
  soldCount: number;
}

export interface ListingDetails extends Listing {
  isReserved: boolean;
  trust: Trust;
  seller: (PersonRef & { createdAt: string; businessDescription?: string }) | null;
}

export interface Order {
  _id: string;
  orderNumber: string;
  listingId: string;
  listingSnapshot: { title: string; image: string; condition: Condition; location: string };
  amount: number;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  shippingAddress: { fullName: string; phone: string; address: string; city: string; note?: string };
  timeline: { status: OrderStatus; at: string; note?: string }[];
  refundRequest?: { reason: string; status: "requested" | "approved" | "rejected"; requestedAt: string } | null;
  buyer?: PersonRef | null;
  seller?: PersonRef | null;
  review?: { rating: number; comment: string } | null;
  payment?: { transactionId: string; method: string; status: PaymentStatus; createdAt: string } | null;
  createdAt: string;
}

export interface Payment {
  _id: string;
  orderId: string;
  orderNumber: string;
  title: string;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  buyer: PersonRef | null;
  seller: PersonRef | null;
  createdAt: string;
}

export interface Review {
  _id: string;
  rating: number;
  comment: string;
  createdAt: string;
  reviewer: PersonRef | null;
  seller: PersonRef | null;
  order?: { orderNumber: string; title: string; image: string };
}

export interface Application {
  _id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string | null;
  status: SellerStatus;
  createdAt: string;
  reviewedAt: string | null;
  user?: PersonRef | null;
}

export interface Notice {
  _id: string;
  type: string;
  title: string;
  message: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}
