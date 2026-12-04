/**
 * Owner decision, 2026-12-04: public online checkout stays OFF until the payment
 * provider's merchant identity, refund handling and available payment methods are
 * verified. While true, paymentReadiness() reports disabled whatever the deployed
 * PAYMENTS_ENABLED value is, so POST /api/checkout fails closed (503) and no
 * Buy Now action is rendered. It does not affect webhooks, reconciliation of
 * existing orders, order status, admin tools or quote/contact forms.
 *
 * Re-enabling requires an explicit owner decision, updated Payment/Privacy policy
 * text, this constant set to false and PAYMENTS_ENABLED="true" on Pages and the Worker.
 */
export const PUBLIC_CHECKOUT_SUSPENDED: boolean = true;
