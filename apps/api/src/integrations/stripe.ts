import Stripe from 'stripe';
import { env } from '../config/env';

export const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2023-10-16' })
  : null;

export const createStripeSession = async (amount: number, dealId: string) => {
  if (!stripe) {
    return { id: `demo_session_${dealId}` };
  }
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    success_url: `${process.env.PUBLIC_WEB_URL || 'http://localhost:5173'}/checkout/success`,
    cancel_url: `${process.env.PUBLIC_WEB_URL || 'http://localhost:5173'}/checkout/cancel`,
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: amount * 100,
          product_data: { name: 'SponsorOS deposit' },
        },
        quantity: 1,
      },
    ],
    metadata: { dealId },
  });
  return session;
};
