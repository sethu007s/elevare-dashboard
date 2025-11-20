#!/bin/bash

DOMAIN="yourdomain.com"
EMAIL="you@example.com"

echo "🔒 Installing HTTPS using Certbot..."

docker run -it --rm \
  -p 80:80 \
  -v /etc/letsencrypt:/etc/letsencrypt \
  certbot/certbot certonly \
  --standalone -d $DOMAIN -m $EMAIL --agree-tos --non-interactive

echo "🔁 Reloading Nginx..."
docker exec elevare-nginx nginx -s reload

echo "✨ HTTPS Enabled!"
