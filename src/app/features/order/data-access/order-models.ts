export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface PickupSlots {
  date: string;
  canPickupNow: boolean;
  slots: string[];
}

export interface CreateOrderRequest {
  customerName: string;
  phone: string;
  note: string;
  pickupDate: string | null;
  pickupTime: string | null;
  expectedTotal: number;
  items: { variantId: string; quantity: number; note: string }[];
}

export interface OrderItem {
  productName: string;
  variantName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
  note: string | null;
}

export interface Order {
  code: string;
  status: OrderStatus;
  customerName: string;
  phone: string;
  note: string | null;
  pickupAt: string | null;
  createdAt: string;
  total: number;
  canCancel: boolean;
  items: OrderItem[];
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Chờ quán xác nhận',
  confirmed: 'Quán đã nhận đơn',
  preparing: 'Đang chuẩn bị',
  ready: 'Sẵn sàng để lấy',
  completed: 'Hoàn tất',
  cancelled: 'Đã hủy',
};
