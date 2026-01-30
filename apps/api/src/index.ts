import { createServer } from 'node:http';
import { createYoga, createSchema } from 'graphql-yoga';
import { typeDefs } from './graphql/schema';
import { resolvers } from './graphql/resolvers';
import { createContext } from './graphql/context';
import { env } from './config/env';
import { enforceRateLimit } from './middleware/rateLimit';
import { startSanitySyncJob } from './jobs/sanitySync';
import { stripe } from './integrations/stripe';
import { prisma } from './config/prisma';
import type Stripe from 'stripe';

const schema = createSchema({ typeDefs, resolvers });

const yoga = createYoga({
  schema,
  context: async (ctx) => {
    const ip = ctx.request.headers.get('x-forwarded-for') || 'local';
    const { allowed } = await enforceRateLimit(ip);
    if (!allowed) {
      throw new Error('Rate limit exceeded');
    }
    return createContext(ctx);
  },
  cors: {
    origin: '*',
    credentials: true,
  },
  graphiql: env.NODE_ENV !== 'production',
});

const server = createServer(async (req, res) => {
  if (req.url === '/health' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  if (req.url === '/stripe/webhook' && req.method === 'POST') {
    const chunks: Uint8Array[] = [];
    for await (const chunk of req) {
      chunks.push(chunk as Uint8Array);
    }
    const rawBody = Buffer.concat(chunks);
    if (!stripe || !env.STRIPE_WEBHOOK_SECRET) {
      res.writeHead(200);
      res.end('Stripe webhook skipped');
      return;
    }
    const signature = req.headers['stripe-signature'] as string;
    try {
      const event = stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
      if (event.type === 'checkout.session.completed') {
        const session = event.data.object as Stripe.Checkout.Session;
        const payment = await prisma.payment.findFirst({ where: { stripeSessionId: session.id } });
        if (payment) {
          await prisma.payment.update({ where: { id: payment.id }, data: { status: 'SUCCEEDED' } });
          await prisma.deal.update({ where: { id: payment.dealId }, data: { status: 'PAID' } });
        }
      }
      res.writeHead(200);
      res.end('ok');
    } catch (error) {
      res.writeHead(400);
      res.end('Webhook error');
    }
    return;
  }
  return yoga(req, res);
});

server.listen(Number(env.PORT), () => {
  console.log(`SponsorOS API running on http://localhost:${env.PORT}/graphql`);
});

if (env.NODE_ENV === 'production') {
  startSanitySyncJob();
}
