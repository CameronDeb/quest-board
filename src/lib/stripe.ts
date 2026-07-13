import "server-only";

import Stripe from "stripe";

// Platform fee: 10% of the bounty, kept when the transfer is made.
export const PLATFORM_FEE_RATE = 0.1;

export function transferAmountCents(budgetCents: number): number {
  return budgetCents - Math.round(budgetCents * PLATFORM_FEE_RATE);
}

let stripeSingleton: Stripe | null = null;

export function getStripe(): Stripe {
  if (!stripeSingleton) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    stripeSingleton = new Stripe(key);
  }
  return stripeSingleton;
}
