export interface Variant {
  _id: string;
  size: string;
  color: string;
  colorHex?: string;
  stock: number;
  sku: string;
}

export interface Category {
  _id: string;
  name: string;
  slug: string;
  gender: string;
}

export interface Review {
  _id: string;
  user: { _id: string; name: string; avatar?: string };
  rating: number;
  title?: string;
  comment: string;
  createdAt: string;
}

export interface Product {
  _id: string;
  name: string;
  slug: string;
  description: string;
  brand: string;
  category: Category;
  gender: string;
  images: string[];
  price: number;
  discountPercent: number;
  discountedPrice: number;
  material?: string;
  variants: Variant[];
  totalStock: number;
  tags: string[];
  isNewArrival: boolean;
  isBestSeller: boolean;
  isFeatured: boolean;
  ratingAverage: number;
  ratingCount: number;
  reviews?: Review[];
}

export interface Address {
  _id?: string;
  label?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
}

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone?: string;
  avatar?: string;
  addresses: Address[];
  wishlist: string[];
  isEmailVerified: boolean;
}

export interface CartItem {
  _id: string;
  product: Product;
  variantId: string;
  size: string;
  color: string;
  quantity: number;
  priceAtAdd: number;
  savedForLater: boolean;
}

export interface Cart {
  _id: string;
  items: CartItem[];
  couponCode: string | null;
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  shippingCost: number;
  taxAmount: number;
  total: number;
  couponError: string | null;
}

export interface Order {
  _id: string;
  orderNumber: string;
  items: Array<{
    product: string;
    name: string;
    image: string;
    size: string;
    color: string;
    quantity: number;
    price: number;
  }>;
  shippingAddress: Address;
  itemsSubtotal: number;
  discountAmount: number;
  shippingCost: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  estimatedDelivery?: string;
  trackingNumber?: string;
  createdAt: string;
}
