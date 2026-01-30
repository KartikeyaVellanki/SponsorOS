# SponsorOS

SponsorOS is a sponsorship marketplace + ROI engine inspired by Anvara. It ships with a futuristic, high-density UI, a GraphQL API, and full demo data so you can run a founder-ready demo in minutes.

## Stack
- **Web**: React + TypeScript + TailwindCSS + shadcn/ui + Radix + Framer Motion
- **Data/UI**: TanStack Query + TanStack Table + Recharts + RHF + Zod + sonner + cmdk
- **API**: Node.js + TypeScript + GraphQL Yoga + Prisma
- **DB**: PostgreSQL
- **Cache/Rate Limit**: Redis
- **CMS**: Sanity Studio
- **Vector Search**: Pinecone (fallback in-memory)
- **Integrations**: Auth0, Mapbox, TalkJS, OpenAI, Mixpanel, Stripe, SendGrid, Placer (mock)

## Quickstart (one command)
```bash
cp infra/.env.example infra/.env
# Fill in keys you have (optional)

docker compose -f infra/docker-compose.yml up --build
```

Open:
- Web: http://localhost:5173
- API: http://localhost:4000/graphql
- Sanity: http://localhost:3333

## Demo Accounts (Founder Demo Mode)
Toggle **Founder Demo Mode** in the sidebar. Seeded demo users:
- Brand: `brand@sponsoros.dev`
- Seller: `seller@sponsoros.dev`
- Admin: `admin@sponsoros.dev`

## 5‑Minute Founder Demo Script
1. **Landing → Onboarding Wizard**: build a campaign brief and save.
2. **Marketplace**: browse cards/table, open a listing.
3. **Listing Detail**: highlight “Why this matches,” assets table, audience panel, Mapbox map, similar listings.
4. **Messages**: show TalkJS embed (if configured).
5. **Offer Builder**: build line items, preview, generate proposal summary.
6. **Dashboard**: ROI widget + confidence band, pipeline kanban/table, activity timeline.
7. **Stripe**: click “Pay deposit” to show checkout flow (sandbox or demo).
8. **Admin**: run “Sync now” to pull from Sanity.

## Environment Variables
See `infra/.env.example` and app-specific `.env.example` files. Critical values:
- `DATABASE_URL`, `REDIS_URL`
- `AUTH0_DOMAIN`, `AUTH0_AUDIENCE`
  - Web: `VITE_AUTH0_DOMAIN`, `VITE_AUTH0_CLIENT_ID`, `VITE_AUTH0_AUDIENCE`, `VITE_AUTH0_CALLBACK_URL`
- `OPENAI_API_KEY`
- `PLACER_API_KEY` (optional; uses mock when missing)
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `VITE_STRIPE_PUBLISHABLE_KEY`
- `MAPBOX_TOKEN`, `TALKJS_APP_ID`, `MIXPANEL_TOKEN`
- `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_TOKEN`
- `PINECONE_API_KEY`, `PINECONE_INDEX`

## Stripe Webhooks (local)
If you want real webhook updates locally:
```bash
stripe listen --forward-to localhost:4000/stripe/webhook
```

## Scripts
From repo root:
- `npm run dev` – run web + api + sanity
- `npm run test` – run backend + frontend tests
- `npm run seed` – seed database
- `npm run sanity:dev` – run Sanity studio only

## API (GraphQL)
Queries:
- `me`, `listings`, `listing`, `recommendedListings`, `similarListings`, `deals`, `deal`, `offer`, `roi`

Mutations:
- `upsertCampaignBrief`, `saveListing`, `createThread`, `createOffer`, `updateOffer`, `sendOffer`, `acceptOffer`,
  `createCheckoutSession`, `addNote`, `syncSanityNow`, `generateProposalSummary`

## Testing
- **API**: ROI estimator unit test + resolver test
- **Web**: listing card render + offer wizard validation

## Architecture Notes
See `ARCHITECTURE.md`.
