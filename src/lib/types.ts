export interface ProductDTO {
  id: string;
  sku: string;
  slug: string;
  title: string;
  collection: string;
  collectionSlug: string;
  category: string;
  event: string;
  color: string;
  buyPrice: number;
  rentPrice: number;
  deposit: number;
  stock: number;
  status: string;
  image: string;
  altImage: string | null;
  description: string;
  featured: boolean;
  preloved: boolean;
  isJewellery: boolean;
}

export type PurchaseMode = "BUY" | "RENT";

export interface CartItem {
  key: string; // `${productId}__${size}__${mode}`
  productId: string;
  sku: string;
  slug: string;
  title: string;
  collection: string;
  image: string;
  size: string;
  mode: PurchaseMode;
  quantity: number;
  unitPrice: number;
  deposit: number;
  stock: number;
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  pincode: string;
  notes: string | null;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotal: number;
  depositTotal: number;
  shippingFee: number;
  totalAmount: number;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  createdAt: string;
  updatedAt: string;
  items: {
    id: string;
    sku: string;
    title: string;
    image: string;
    size: string;
    mode: string;
    quantity: number;
    unitPrice: number;
    deposit: number;
    lineTotal: number;
  }[];
}
