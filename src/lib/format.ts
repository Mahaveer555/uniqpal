export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string | Date): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function getFreeShippingThreshold(): number {
  return 10000;
}

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= getFreeShippingThreshold() ? 0 : 250;
}

export const ORDER_STATUSES = [
  "PLACED",
  "CONFIRMED",
  "TAILORING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_META: Record<
  string,
  { label: string; badgeClass: string; stepIndex: number }
> = {
  PLACED: {
    label: "Order Placed",
    badgeClass: "bg-[#f3ece1] text-[#5c4e44] border-[#ddd1be]",
    stepIndex: 0,
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-[#efe5d1] text-[#7c5c22] border-[#cfa968]",
    stepIndex: 1,
  },
  TAILORING: {
    label: "In Tailoring & QC",
    badgeClass: "bg-[#e7ecf2] text-[#2a4259] border-[#b7c7d8]",
    stepIndex: 2,
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "bg-[#e4ece7] text-[#1e4335] border-[#9bbcab]",
    stepIndex: 3,
  },
  DELIVERED: {
    label: "Delivered",
    badgeClass: "bg-[#1e4335] text-[#faf6f0] border-[#1e4335]",
    stepIndex: 4,
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-[#f5e6e7] text-[#6d1f24] border-[#d8a7aa]",
    stepIndex: -1,
  },
};

export const COLLECTION_LIST = [
  { name: "All Couture", slug: "all" },
  { name: "Bridal Lehengas", slug: "bridal-lehengas" },
  { name: "Sangeet & Cocktail", slug: "sangeet-cocktail" },
  { name: "Haldi & Mehendi", slug: "haldi-mehendi" },
  { name: "Reception & Engagement", slug: "reception-engagement" },
  { name: "Navratri & Garba", slug: "navratri-garba" },
  { name: "Rajputi Poshak", slug: "rajputi-poshak" },
  { name: "Couture Gowns", slug: "couture-gowns" },
  { name: "Bridal Jewellery", slug: "bridal-jewellery" },
] as const;

export const SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;

export const BRAND_INFO = {
  name: "UNIQPAL",
  tagline: "Forever’s Need",
  subtitle: "Luxury Indian Couture & Bridal House",
  address: "858, Keshavpura, Sector 7, Kota, Rajasthan 324005",
  phone: "+91 81071 77492",
  email: "concierge@uniqpal.fashion",
  instagram: "@uniqpal.fashion",
  hours: "Open Daily · 10:30 AM – 8:30 PM IST",
};
