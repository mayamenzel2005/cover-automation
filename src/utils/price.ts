/**
 * Extracts the dollar amount from a price text on the page.
 * Works with any surrounding label: "$29.99", "Tax: $3.20", "Item total: $39.98".
 */
export function parsePrice(text: string): number {
  const match = text.match(/\$\s*(\d+(?:\.\d+)?)/);
  if (!match) {
    throw new Error(`No dollar amount found in "${text}"`);
  }
  return Number(match[1]);
}
