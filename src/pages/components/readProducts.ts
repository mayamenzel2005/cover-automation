import type { Locator } from '@playwright/test';
import type { Product } from '../../types';
import { parsePrice } from '../../utils/price';

/**
 * Reads name, price and description from product rows.
 * Inventory cards, cart rows and checkout rows share the same markup,
 * so all three pages use this one reader.
 * Reads what is there right now: returns an empty list if there are no rows.
 */
export async function readProducts(rows: Locator): Promise<Product[]> {
  const products: Product[] = [];
  for (const row of await rows.all()) {
    products.push({
      name: await row.getByTestId('inventory-item-name').innerText(),
      price: parsePrice(await row.getByTestId('inventory-item-price').innerText()),
      description: await row.getByTestId('inventory-item-desc').innerText(),
    });
  }
  return products;
}
