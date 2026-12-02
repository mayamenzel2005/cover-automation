import { faker } from '@faker-js/faker';
import type { CustomerInfo } from '../types';

/** A new, valid customer with random details on every call. */
export function createCustomer(): CustomerInfo {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    postalCode: faker.location.zipCode(),
  };
}

/** Every field the checkout form requires. Used to drive the "missing field" tests. */
export const requiredCustomerFields: readonly (keyof CustomerInfo)[] = [
  'firstName',
  'lastName',
  'postalCode',
];

/** A new valid customer with one field left empty. */
export function customerWithout(field: keyof CustomerInfo): CustomerInfo {
  return { ...createCustomer(), [field]: '' };
}

/** A customer where exactly one field holds an invalid value. */
export interface InvalidCustomerCase {
  readonly description: string;
  readonly customer: CustomerInfo;
}

/**
 * Invalid values the shop should reject, one field at a time,
 * so a failure shows exactly which field lacks validation.
 * Values are random where the exact value does not matter.
 */
export function invalidCustomerCases(): InvalidCustomerCase[] {
  const invalidNames: Record<string, string> = {
    'only spaces': '   ',
    'only digits': faker.string.numeric(8),
    'only symbols': faker.string.symbol(8),
  };
  // Postal codes follow the US format that createCustomer() uses (faker zipCode).
  const invalidPostalCodes: Record<string, string> = {
    'only spaces': '   ',
    'letters': faker.string.alpha(5),
    'symbols': faker.string.symbol(5),
    'too long (20 digits)': faker.string.numeric(20),
  };

  const cases: InvalidCustomerCase[] = [];
  for (const field of ['firstName', 'lastName'] as const) {
    for (const [description, value] of Object.entries(invalidNames)) {
      cases.push({ description: `${field}: ${description}`, customer: { ...createCustomer(), [field]: value } });
    }
  }
  for (const [description, value] of Object.entries(invalidPostalCodes)) {
    cases.push({ description: `postalCode: ${description}`, customer: { ...createCustomer(), postalCode: value } });
  }
  return cases;
}
