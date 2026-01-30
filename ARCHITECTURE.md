# SponsorOS Architecture

## System Overview
- **Web** (Vite React): dark-first, glass UI, motion, charts, tables.
- **API** (GraphQL Yoga): Prisma + PostgreSQL + Redis rate limiting + integrations.
- **CMS** (Sanity): listing content managed without redeploy.
- **Vector Search** (Pinecone): listing similarity for recommendations.

## Data Flow
1. Brand completes Campaign Brief → stored in Postgres.
2. Recommendations query uses campaign filters + similarity for match score.
3. Offer Builder creates Offers + Line Items; ROI engine snapshots for ROI query.
4. Stripe checkout creates Payment records and webhook updates Deal state.

## ROI Engine
Deterministic, explainable model with factor weights and confidence band. The API stores a snapshot per offer so the UI can show historical confidence.

## Integrations
- **Auth0**: JWT verification + RBAC in resolvers.
- **OpenAI**: proposal summary + activation ideas (default). Abstraction allows **Groq** or **Cerebras** as optional providers.
- **Mixpanel**: client + server events.
- **SendGrid**: offer notifications.
- **Mapbox/TalkJS**: listing map + messaging.
- **Placer**: mocked insights module with real integration surface.

## Caching + Rate Limiting
Redis-backed limiter enforces request throughput. Results caching can be added at resolver layer with TTLs (e.g., listings, recommendations).

## Tradeoffs
- GraphQL schema is optimized for demo velocity (lean types). Expand to pagination and filtering inputs as needed.
- Pinecone is optional; in-memory similarity provides dev fallback.

## Scaling Next
- Queue-based sync jobs for Sanity and embedding ingestion (BullMQ).
- Dedicated search index (OpenSearch/Meilisearch) for marketplace filters.
- Multi-tenant RBAC + row-level security.
- Real-time notifications (WebSockets).
- Fine-grained pricing models + forecast tool.
