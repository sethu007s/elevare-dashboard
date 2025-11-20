#!/bin/bash

echo "📜 Showing logs for Backend + Nginx + MySQL..."

docker logs elevare-backend -f &
docker logs elevare-nginx -f &
docker logs elevare-mysql -f
