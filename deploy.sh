#!/bin/bash

# VirtualTrade Deployment Script
set -e

echo "🚀 Starting VirtualTrade deployment..."

# Check if .env.production exists
if [ ! -f .env.production ]; then
    echo "❌ .env.production not found. Please copy .env.production and configure it."
    exit 1
fi

# Source env
source .env.production

# Build and start
echo "📦 Building Docker images..."
docker compose -f docker-compose.prod.yml build

echo "🗄️ Running database migrations..."
docker compose -f docker-compose.prod.yml run --rm app npx drizzle-kit migrate

echo "🌱 Seeding database (first deploy only)..."
docker compose -f docker-compose.prod.yml run --rm app npx tsx scripts/seed.ts || true

echo "🚀 Starting services..."
docker compose -f docker-compose.prod.yml up -d

echo "✅ Deployment complete!"
echo "   App: http://localhost (or https://your-domain.com)"
echo ""
echo "📋 Useful commands:"
echo "   docker compose -f docker-compose.prod.yml logs -f    # View logs"
echo "   docker compose -f docker-compose.prod.yml restart    # Restart"
echo "   docker compose -f docker-compose.prod.yml down       # Stop"
