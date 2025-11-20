#!/bin/bash

echo "🧹 Cleaning up unused Docker images & volumes..."

docker system prune -a --volumes -f

echo "✨ Cleanup complete!"
