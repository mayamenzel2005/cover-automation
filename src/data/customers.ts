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
