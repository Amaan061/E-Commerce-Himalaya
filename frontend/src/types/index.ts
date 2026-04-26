export interface Book {
  id: string;
  title: string;
  author: string;
  publisher?: string;
  isbn?: string;
  description?: string;
  price: number;
  mrp?: number;
  genre?: string;
  genre_slug?: string;
  genre_id?: number;
  language?: string;
  pages?: number;
  cover_image?: string;
  stock: number;
  sold_count?: number;
  is_featured?: boolean;
  avg_rating?: number;
  review_count?: number;
  related?: Book[];
  created_at?: string;
}

export interface Review {
  id: string;
  book_id: string;
  user_id: string;
  user_name: string;
  rating: number;
  title?: string;
  body?: string;
  created_at: string;
  likes_count: number;
  user_liked: boolean;
}

export interface Genre {
  id: number;
  name: string;
  slug: string;
}

export interface CartItem {
  book: Book;
  quantity: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: 'customer' | 'admin';
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  is_default: boolean;
}

export interface OrderItem {
  id: string;
  book_id: string;
  title: string;
  author: string;
  cover_image?: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface OrderHistory {
  status: string;
  note?: string;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  subtotal: number;
  discount: number;
  shipping_charge: number;
  total: number;
  coupon_code?: string;
  items: OrderItem[];
  history: OrderHistory[];
  shipping_name?: string;
  shipping_phone?: string;
  shipping_line1?: string;
  shipping_line2?: string;
  shipping_city?: string;
  shipping_state?: string;
  shipping_pincode?: string;
  estimated_delivery?: string;
  tracking_number?: string;
  created_at: string;
}

export interface PaginatedReviews {
  reviews: Review[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}
