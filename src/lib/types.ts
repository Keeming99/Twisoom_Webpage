export type Availability = 'available' | 'sold_out';

export interface Bouquet {
  id: string;
  name: string;
  price: number;
  categories: string[];
  description: string;
  image_url: string | null;
  image_path: string | null;
  video_url: string | null;
  lead_days: number;
  availability: Availability;
  featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  sort_order: number;
}

export type PaymentChoice = 'full' | 'deposit' | 'chat';
export type OrderStatus = 'new' | 'confirmed' | 'in_progress' | 'ready' | 'completed' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'deposit_paid' | 'paid';

export interface OrderItem { id: string; name: string; price: number; qty: number }

export interface Order {
  id: string;
  order_no: string;
  customer_name: string;
  phone: string;
  method: 'Pickup' | 'Delivery';
  address: string | null;
  needed_date: string;
  time_slot: string | null;
  remarks: string | null;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  promo_code: string | null;
  total: number;
  payment_choice: PaymentChoice;
  amount_due_now: number;
  status: OrderStatus;
  payment_status: PaymentStatus;
  admin_notes: string;
  created_at: string;
  updated_at: string;
}

export interface PromoCode {
  id: string;
  code: string;
  kind: 'percent' | 'fixed';
  value: number;
  min_spend: number;
  starts_on: string | null;
  ends_on: string | null;
  max_uses: number | null;
  uses_count: number;
  active: boolean;
}

export interface ShopSettings {
  acceptingOrders: boolean;
  closedMessage: string;
  minNoticeDays: number;
  maxDaysAhead: number;
  maxOrdersPerDay: number | null;
  depositPercent: number;
  blockedDates: string[];
  fullDates: string[];
}
