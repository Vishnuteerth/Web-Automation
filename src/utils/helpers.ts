/**
 * Generic helper utilities shared across specs.
 */

/** Parses a SauceDemo price string like "$29.99" into a number. */
export function parsePrice(priceText: string): number {
  return Number(priceText.replace('$', '').trim());
}
