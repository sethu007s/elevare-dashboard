#!/bin/bash

echo "🔄 Updating Elevare Academy Platform..."

cd "$(dirname "$0")/.."

echo "⬇ Pulling latest code..."
git pull origin main

echo "📦 Rebuilding & restarting containers..."
docker-compose down
docker-compose build
docker-compose up -d

echo "✨ Update complete!"
docker ps
