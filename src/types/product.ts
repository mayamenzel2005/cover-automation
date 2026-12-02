/** A product as read from the sauce_demo pages */
export interface Product {
  readonly name: string;
  /** Price in dollars, e.g. 29.99 */
  readonly price: number;
  readonly description?: string;
}

export type SortField = 'name' | 'price';
export type SortDirection = 'asc' | 'desc';

/** What the test wants sorted */
export interface SortOption {
  readonly field: SortField;
  readonly direction: SortDirection;
}
