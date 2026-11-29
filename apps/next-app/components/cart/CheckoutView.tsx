'use client';

import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';

import { formatCurrency, PAYMENT_METHOD_LABELS } from '@medicare/shared';
import type { CheckoutSummaryPayload, DeliveryAddress, PaymentMethod } from '@medicare/shared';

import { FormField } from '../auth/FormField';
import { getCheckoutSummary, placeOrder } from '../../lib/cartClient';

/** The address of a customer that never checked out. */
const EMPTY_ADDRESS: DeliveryAddress = {
  fullName: '',
  phone: '',
  line1: '',
  line2: null,
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
};

/**
 * Builds the key of a checkout.
 *
 * The key makes a repeated submission answer with the order that already
 * exists instead of creating a second one.
 */
function createIdempotencyKey(): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : Math.random().toString(36).slice(2) + Date.now().toString(36);

  return 'mc-' + random.replace(/[^A-Za-z0-9]/g, '').slice(0, 100);
}

/**
 * The checkout of the signed-in customer.
 *
 * The page sends the address and the payment method; the API calculates the
 * prices, checks the stock and the prescriptions and creates the order.
 */
export function CheckoutView() {
  const router = useRouter();
  const [summary, setSummary] = useState<CheckoutSummaryPayload | null>(null);
  const [address, setAddress] = useState<DeliveryAddress>(EMPTY_ADDRESS);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isPlacing, setIsPlacing] = useState(false);
  const idempotencyKey = useRef(createIdempotencyKey());

  useEffect(() => {
    const controller = new AbortController();

    setIsLoading(true);
    setError(null);

    getCheckoutSummary()
      .then((payload) => {
        setSummary(payload);
        setAddress((current) => ({
          ...current,
          ...(payload.deliveryAddress ?? {}),
        }));
        setIsLoading(false);
      })
      .catch((cause: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        setError(cause instanceof Error ? cause.message : 'The checkout could not be loaded.');
        setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  const updateAddress = (field: keyof DeliveryAddress, value: string) => {
    setAddress((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isPlacing) {
      return;
    }

    setFormError(null);

    const missing = (
      [
        ['fullName', 'the name of the recipient'],
        ['phone', 'the contact number'],
        ['line1', 'the address'],
        ['city', 'the city'],
        ['state', 'the state'],
        ['postalCode', 'the postal code'],
        ['country', 'the country'],
      ] as [keyof DeliveryAddress, string][]
    ).find(([field]) => (address[field] ?? '').toString().trim().length === 0);

    if (missing) {
      setFormError('Please fill in ' + missing[1] + '.');
      return;
    }

    setIsPlacing(true);

    try {
      const result = await placeOrder(
        {
          deliveryAddress: { ...address, line2: address.line2 || null },
          paymentMethod,
        },
        idempotencyKey.current,
      );

      router.push('/order/' + encodeURIComponent(result.order.orderNumber));
      router.refresh();
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'The order could not be placed.');
      setIsPlacing(false);
    }
  };

  const isBlocked = summary !== null && !summary.canCheckout;

  if (isLoading) {
    return (
      <p className="mc-catalog-status" role="status">
        Loading the checkout...
      </p>
    );
  }

  if (error || !summary) {
    return (
      <div className="mc-state mc-state--error" role="alert">
        <h2 className="mc-state__title">The checkout could not be loaded</h2>
        <p className="mc-state__description">{error ?? 'The checkout is not available.'}</p>
      </div>
    );
  }

  return (
    <div className="mc-checkout">
      <form className="mc-form mc-checkout__form" onSubmit={handleSubmit} noValidate>
        <section className="mc-checkout__section" aria-labelledby="checkout-address-heading">
          <h2 className="mc-account__section-title" id="checkout-address-heading">
            Delivery address
          </h2>

          <FormField
            id="checkout-name"
            label="Full name"
            value={address.fullName}
            onChange={(value) => updateAddress('fullName', value)}
            autoComplete="name"
            required
            disabled={isPlacing}
          />

          <FormField
            id="checkout-phone"
            label="Phone number"
            type="tel"
            value={address.phone}
            onChange={(value) => updateAddress('phone', value)}
            autoComplete="tel"
            required
            disabled={isPlacing}
          />

          <FormField
            id="checkout-line1"
            label="Address"
            value={address.line1}
            onChange={(value) => updateAddress('line1', value)}
            autoComplete="address-line1"
            required
            disabled={isPlacing}
          />

          <FormField
            id="checkout-line2"
            label="Address line 2"
            value={address.line2 ?? ''}
            onChange={(value) => updateAddress('line2', value)}
            autoComplete="address-line2"
            hint="A flat, a landmark or a floor - it is optional."
            disabled={isPlacing}
          />

          <div className="mc-checkout__grid">
            <FormField
              id="checkout-city"
              label="City"
              value={address.city}
              onChange={(value) => updateAddress('city', value)}
              autoComplete="address-level2"
              required
              disabled={isPlacing}
            />

            <FormField
              id="checkout-state"
              label="State"
              value={address.state}
              onChange={(value) => updateAddress('state', value)}
              autoComplete="address-level1"
              required
              disabled={isPlacing}
            />

            <FormField
              id="checkout-postal"
              label="Postal code"
              value={address.postalCode}
              onChange={(value) => updateAddress('postalCode', value)}
              autoComplete="postal-code"
              required
              disabled={isPlacing}
            />

            <FormField
              id="checkout-country"
              label="Country"
              value={address.country}
              onChange={(value) => updateAddress('country', value)}
              autoComplete="country-name"
              required
              disabled={isPlacing}
            />
          </div>
        </section>

        <section className="mc-checkout__section" aria-labelledby="checkout-payment-heading">
          <h2 className="mc-account__section-title" id="checkout-payment-heading">
            Payment method
          </h2>

          <div className="mc-checkout__payment" role="radiogroup" aria-label="Payment method">
            {summary.paymentMethods.map((option) => (
              <label className="mc-checkout__payment-option" key={option.method}>
                <input
                  type="radio"
                  name="payment-method"
                  value={option.method}
                  aria-label={PAYMENT_METHOD_LABELS[option.method]}
                  checked={paymentMethod === option.method}
                  onChange={() => setPaymentMethod(option.method)}
                  disabled={isPlacing}
                />
                <span>
                  <span className="mc-checkout__payment-title">
                    {PAYMENT_METHOD_LABELS[option.method]}
                  </span>
                  <span className="mc-form-note">Pay the courier when the order arrives.</span>
                </span>
              </label>
            ))}
          </div>

          <p className="mc-form-note">
            <ShieldCheck size={14} aria-hidden="true" /> No online payment is integrated yet, so
            cash on delivery is the only method.
          </p>
        </section>

        {summary.issues.length > 0 ? (
          <div className="mc-checkout__issues">
            {summary.issues.map((issue) => (
              <p
                className="mc-alert mc-alert--error"
                role="alert"
                key={issue.code + issue.medicineId}
              >
                {issue.message}
              </p>
            ))}
          </div>
        ) : null}

        {formError ? (
          <p className="mc-alert mc-alert--error" role="alert">
            {formError}
          </p>
        ) : null}

        <button
          className="mc-btn mc-btn--primary mc-btn--md mc-btn--block"
          type="submit"
          disabled={isPlacing || isBlocked}
        >
          <span className="mc-btn__icon" aria-hidden="true">
            <Lock size={16} />
          </span>
          <span className="mc-btn__label">
            {isPlacing
              ? 'Placing the order...'
              : isBlocked
                ? 'The order cannot be placed yet'
                : 'Place the order'}
          </span>
        </button>
      </form>

      <aside className="mc-checkout__aside">
        <h2 className="mc-account__section-title">Your order</h2>

        <ul className="mc-checkout__items">
          {summary.items.map((item) => (
            <li className="mc-checkout__item" key={item.medicineId}>
              <span className="mc-checkout__item-name">
                {item.name} <span>x {item.quantity}</span>
              </span>
              <span className="mc-checkout__item-total">{formatCurrency(item.lineTotal)}</span>
              {item.requiresPrescription ? (
                <span
                  className={
                    'mc-badge ' +
                    (item.prescriptionReadiness === 'approved'
                      ? 'mc-badge--accent'
                      : 'mc-badge--danger')
                  }
                >
                  {item.prescriptionReadiness === 'approved'
                    ? 'Prescription approved'
                    : 'Prescription missing'}
                </span>
              ) : null}
            </li>
          ))}
        </ul>

        <div className="mc-cart-totals">
          <div className="mc-cart-totals__row">
            <span>Items</span>
            <span>{summary.totals.itemCount}</span>
          </div>
          <div className="mc-cart-totals__row">
            <span>Subtotal</span>
            <span>{formatCurrency(summary.totals.subtotal)}</span>
          </div>
          <div className="mc-cart-totals__row">
            <span>Delivery</span>
            <span>
              {summary.totals.shipping === 0 ? 'Free' : formatCurrency(summary.totals.shipping)}
            </span>
          </div>
          <div className="mc-cart-totals__row mc-cart-totals__row--total">
            <span>Total</span>
            <span>{formatCurrency(summary.totals.total)}</span>
          </div>
        </div>

        <Link className="mc-detail__back" href="/cart">
          <ArrowLeft size={16} aria-hidden="true" />
          Back to the cart
        </Link>
      </aside>
    </div>
  );
}
