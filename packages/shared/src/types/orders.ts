import type { OrderStatus, PaymentMethod, PaymentStatus } from '../constants/cart.js';
import type { UserRole } from '../constants/auth.js';
import type { DeliveryAddress } from './cart.js';

/**
 * One line of a placed order.
 *
 * Every field is a snapshot of the catalogue at the moment of the order, so
 * a later price change or a renamed medicine never rewrites the history of
 * an order.
 */
export interface OrderItem {
  medicineId: string;
  name: string;
  brand: string;
  slug: string;
  /** The price of one unit when the order was placed. */
  price: number;
  quantity: number;
  lineTotal: number;
  /** Whether the medicine needed a prescription when the order was placed. */
  requiresPrescription: boolean;
  /** The approved prescription that covered this line, when there was one. */
  prescriptionId: string | null;
}

/** An entry in the order status history audit trail. */
export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  changedAt: string;
  changedBy?: string;
  changedByName?: string;
  changedByRole?: UserRole;
  note?: string;
}

/** A placed order. */
export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  /** Gateway payment reference id (e.g. Razorpay pay_...) when paid online. */
  paymentReference?: string | null;
  items: OrderItem[];
  /** The address the order is delivered to. */
  deliveryAddress: DeliveryAddress;
  subtotal: number;
  shipping: number;
  total: number;
  /** The number of units in the order. */
  itemCount: number;
  statusHistory: OrderStatusHistoryEntry[];
  cancellationReason?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

/** Pagination information for order listings. */
export interface OrderPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

/** Payload of GET /api/orders (Customer orders). */
export interface CustomerOrdersPayload {
  orders: Order[];
  pagination: OrderPagination;
}

/** Payload of GET /api/staff/orders (Staff orders list). */
export interface StaffOrdersPayload {
  orders: Order[];
  pagination: OrderPagination;
  filters: {
    status?: OrderStatus;
    search?: string;
  };
}

/** Payload of POST /api/checkout. */
export interface OrderConfirmationPayload {
  order: Order;
  /** True when the request repeated an earlier checkout. */
  duplicate: boolean;
}
