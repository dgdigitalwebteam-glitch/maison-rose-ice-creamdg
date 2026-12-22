export type PageRoute =
  | 'home'
  | 'menu'
  | 'product'
  | 'about'
  | 'contact'
  | 'gallery'
  | 'offers'
  | 'cart'
  | 'checkout'
  | 'order-confirmation'
  | 'wishlist'
  | 'privacy'
  | 'terms'
  | 'admin';

export interface ProductSize {
  label: string;
  priceDelta: number;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  description: string;
  price: number;
  imageUrl: string;
  sizes: ProductSize[];
  flavors: string[];
  toppings: string[];
  featured: boolean;
  bestseller: boolean;
  seasonal: boolean;
  inStock: boolean;
  rating: number;
  reviewCount: number;
  dietary?: string[];
  visualTone?: 'rose' | 'cream' | 'burgundy' | 'pistachio' | 'citrus';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: number;
  updatedAt?: unknown;
}

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  imageUrl: string;
  categoryName: string;
  size: string;
  flavor: string;
  toppings: string[];
  unitPrice: number;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  size: string;
  flavor: string;
  toppings: string[];
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Preparing'
  | 'Out for Delivery'
  | 'Completed'
  | 'Cancelled';

export type PaymentMethod = 'Cash on Delivery' | 'WhatsApp Pay' | 'Pay at Pickup';

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  fulfillment: 'delivery' | 'pickup';
  customerAddress: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  discountCode?: string;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  createdAt?: unknown;
  createdAtIso?: string;
  updatedAt?: unknown;
}

export interface Discount {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  description: string;
  active: boolean;
  expiresAt: string;
  updatedAt?: unknown;
}

export interface StoreSettings {
  brandName: string;
  heroHeadline: string;
  heroSubtitle: string;
  promoBanner: string;
  whatsappNumber: string;
  phone: string;
  email: string;
  address: string;
  latitude: number;
  longitude: number;
  openingHours: string;
  deliveryFee: number;
  freeDeliveryThreshold: number;
  instagramHandle: string;
  aboutStory: string;
  seasonalNote: string;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  productId?: string;
  authorName: string;
  authorRole: string;
  rating: number;
  comment: string;
  approved: boolean;
  createdAt?: unknown;
}

export interface Subscriber {
  id: string;
  email: string;
  subscribedAt?: unknown;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status: 'New' | 'Replied' | 'Archived';
  createdAt?: unknown;
}
