import type { DosageForm } from '../constants/catalog.js';
import type { CheckoutIssueCode, PaymentMethod, PrescriptionReadiness } from '../constants/cart.js';

/**
 * One line of the cart of a customer.
 *
 * The cart itself only stores the medicine id and the quantity; every other
 * field of this shape is read live from the catalogue, so a price change is
 * visible in the cart immediately.
 */
export interface CartItem {
  medicineId: string;
  name: string;
  brand: string;
  slug: string;
  /** Optional artwork URL of the medicine. */
  imageUrl?: string;
  /** The current selling price in INR. */
  price: number;
  /** The current list price in INR. */
  mrp: number;
  quantity: number;
  /** price * quantity. */
  lineTotal: number;
  /** The units that are currently available. */
  stock: number;
  /** True when the medicine can be ordered right now. */
  inStock: boolean;
  /** False when the medicine was taken out of the catalogue. */
  available: boolean;
  requiresPrescription: boolean;
  dosageForm: DosageForm;
  strength?: string;
  packSize?: string;
  addedAt: string;
  updatedAt: string;
}

/** The totals of a cart, always calculated by the API. */
export interface CartTotals {
  /** The number of units in the cart. */
  itemCount: number;
  /** The sum of the line totals. */
  subtotal: number;
  /** The shipping charge of the order. */
  shipping: number;
  /** subtotal + shipping. */
  total: number;
}

/** Payload of every cart endpoint. */
export interface CartPayload {
  items: CartItem[];
  totals: CartTotals;
}

/** The body of POST /api/cart/items. */
export interface AddCartItemInput {
  medicineId: string;
  quantity: number;
}

/** The body of PATCH /api/cart/items/:medicineId. */
export interface UpdateCartItemInput {
  quantity: number;
}

/** One line of the checkout summary. */
export interface CheckoutSummaryItem extends CartItem {
  /** Whether an approved prescription covers this line. */
  prescriptionReadiness: PrescriptionReadiness;
}

/** One reason why a checkout cannot be completed yet. */
export interface CheckoutIssue {
  code: CheckoutIssueCode;
  message: string;
  /** The medicine the issue belongs to, when it belongs to one. */
  medicineId: string | null;
}

/** The payment method as the interface offers it. */
export interface PaymentMethodOption {
  method: PaymentMethod;
  label: string;
}

/** Payload of POST /api/checkout/razorpay/order. */
export interface RazorpayOrderPayload {
  /** Public Razorpay Key ID (safe to expose to browser, e.g. rzp_test_...). */
  keyId: string;
  /** Razorpay order identifier (`order_...`). */
  orderId: string;
  /** Amount in smallest currency subunit (paise for INR). */
  amount: number;
  currency: 'INR';
  /** Customer prefill details resolved from the authenticated session / address. */
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

/** Payload of GET /api/checkout/summary. */
export interface CheckoutSummaryPayload {
  items: CheckoutSummaryItem[];
  totals: CartTotals;
  /** The address of the customer, when one was already saved. */
  deliveryAddress: DeliveryAddress | null;
  /** The payment methods the API supports. */
  paymentMethods: PaymentMethodOption[];
  /** Whether Razorpay test/live keys are configured on the backend. */
  razorpayConfigured?: boolean;
  /** The number of approved prescriptions of the customer. */
  approvedPrescriptionCount: number;
  /** The number of prescription medicines in the cart. */
  prescriptionItemCount: number;
  /** The reasons why the checkout cannot be completed yet. */
  issues: CheckoutIssue[];
  /** True when the checkout can be placed right now. */
  canCheckout: boolean;
}

/**
 * A delivery address.
 *
 * The address is validated by the API and stored on the account of the
 * customer, so the next checkout starts with the same values.
 */
export interface DeliveryAddress {
  fullName: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

/** Verification fields returned by the Razorpay Checkout browser modal. */
export interface RazorpayVerificationInput {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

/** The body of POST /api/checkout. */
export interface CheckoutInput {
  deliveryAddress: DeliveryAddress;
  paymentMethod: PaymentMethod;
  razorpay?: RazorpayVerificationInput;
}
