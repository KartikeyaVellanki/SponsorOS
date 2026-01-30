# DigitalOcean Deployment

## App Platform (recommended)
1. Create a new App from GitHub and select this repo.
2. Set services:
   - `apps/api` as a Node service running `npm --workspace apps/api run start`
   - `apps/web` as a static or Node service running `npm --workspace apps/web run build` + serve
   - `cms/sanity` as a Node service (optional, can be hosted separately)
3. Add environment variables from `infra/.env.example`.
4. Add a managed PostgreSQL + Redis and update `DATABASE_URL`/`REDIS_URL`.
5. Configure Stripe webhook: `/stripe/webhook`.

## Droplet + Docker Compose
1. Provision a droplet with Docker installed.
2. Copy repo and `.env` into `/opt/sponsoros`.
3. Run:
   ```bash
   docker compose -f infra/docker-compose.yml up -d --build
   ```
4. Add a reverse proxy (Caddy/Nginx) to route 80/443 to 5173/4000/3333.

## Notes
- Run `npm --workspace apps/api run migrate` after every schema change.
- Seed data is loaded on container boot for demo environments.
- For Stripe webhooks in local Docker, use `stripe listen --forward-to localhost:4000/stripe/webhook`.
