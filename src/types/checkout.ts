/** Details typed into the checkout "Your Information" form. */
export interface CustomerInfo {
  readonly firstName: string;
  readonly lastName: string;
  readonly postalCode: string;
}

/** Amounts read from the checkout overview page, in dollars. */
export interface OrderSummary {
  readonly subtotal: number;
  readonly tax: number;
  readonly total: number;
}
