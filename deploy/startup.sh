#!/bin/bash

echo "🚀 Starting full deployment for Elevare Academy..."

cd "$(dirname "$0")/.."

echo "📦 Building and starting services..."
docker-compose down --remove-orphans
docker-compose build
docker-compose up -d

echo "⏳ Waiting for MySQL to initialize..."
sleep 20

echo "🛠 Running DB migrations or initial setup..."
docker exec elevare-backend flask db upgrade 2>/dev/null || true

echo "✨ Deployment complete!"
docker ps
