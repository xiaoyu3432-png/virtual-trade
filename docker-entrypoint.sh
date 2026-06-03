#!/bin/sh

echo "🚀 Starting VirtualTrade..."

# Wait for postgres to be ready
echo "⏳ Waiting for database..."
until pg_isready -h postgres -U postgres; do
  sleep 1
done
echo "✅ Database is ready"

# Run migrations
echo "📦 Running migrations..."
npx drizzle-kit migrate || true

# Seed data (first run only)
if [ ! -f /app/.seeded ]; then
  echo "🌱 Seeding database..."
  npx tsx scripts/seed.ts || true
  npx tsx scripts/create-admin.ts || true
  touch /app/.seeded
fi

echo "🚀 Starting application..."
exec node server.js
