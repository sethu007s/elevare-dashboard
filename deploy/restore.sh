#!/bin/bash

if [ -z "$1" ]; then
  echo "❌ Usage: ./restore.sh backupfile.sql"
  exit 1
fi

echo "⚠ Restoring database from $1..."

docker exec -i elevare-mysql \
    mysql -u elevare_user -pelevare_pass elevare < "$1"

echo "✨ Database restored!"
