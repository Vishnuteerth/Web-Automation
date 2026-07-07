import { CheckoutInfo } from '../pages/CheckoutStepOnePage';

/**
 * CheckoutDataBuilder
 * --------------------
 * Fluent builder for checkout form payloads. Lets tests express intent
 * ("valid checkout info", "missing postal code") instead of repeating
 * raw object literals across spec files.
 */
export class CheckoutDataBuilder {
  private data: Partial<CheckoutInfo> = {
    firstName: 'John',
    lastName: 'Doe',
    postalCode: '12345',
  };

  static valid(): CheckoutDataBuilder {
    return new CheckoutDataBuilder();
  }

  withoutFirstName(): this {
    delete this.data.firstName;
    return this;
  }

  withoutLastName(): this {
    delete this.data.lastName;
    return this;
  }

  withoutPostalCode(): this {
    delete this.data.postalCode;
    return this;
  }

  build(): Partial<CheckoutInfo> {
    return { ...this.data };
  }
}
