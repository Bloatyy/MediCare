import { PAYMENT_METHOD_LABELS, PAYMENT_METHOD_VALUES, PAYMENT_STATUSES } from '@medicare/shared';
import type { PaymentMethod, PaymentMethodOption, PaymentStatus } from '@medicare/shared';

/**
 * The payment abstraction of the project.
 *
 * No payment gateway is integrated: the project does not hold the
 * credentials of one and the decision to add one has not been taken. The
 * only supported method is cash on delivery, so an order starts with a
 * pending payment status and the money is collected when it is delivered.
 *
 * The abstraction exists so a gateway can be added in a later module
 * without touching the order model, the checkout service or the interface.
 */
export interface PaymentPlan {
  method: PaymentMethod;
  status: PaymentStatus;
  /** The reference of the payment, when a gateway recorded one. */
  reference: string | null;
}

/** The payment methods the interface may offer. */
export function listSupportedPaymentMethods(): PaymentMethodOption[] {
  return PAYMENT_METHOD_VALUES.map((method) => ({
    method,
    label: PAYMENT_METHOD_LABELS[method],
  }));
}

/** Builds the payment plan of a new order. */
export function createPaymentPlan(method: PaymentMethod): PaymentPlan {
  return {
    method,
    status: PAYMENT_STATUSES.PENDING,
    reference: null,
  };
}
