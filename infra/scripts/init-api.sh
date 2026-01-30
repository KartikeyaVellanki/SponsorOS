#!/bin/sh
set -e

cd /app/apps/api

echo "Waiting for database..."
until npx prisma db push; do
  echo "Database not ready yet - retrying in 2s"
  sleep 2
done

echo "Seeding demo data..."
npm run seed

npm run dev
