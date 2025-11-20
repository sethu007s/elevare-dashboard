#!/bin/bash

DATE=$(date +"%Y-%m-%d_%H-%M")
BACKUP_DIR="/var/backups/elevare"
mkdir -p $BACKUP_DIR

echo "💾 Creating MySQL backup: $BACKUP_DIR/db_$DATE.sql"

docker exec elevare-mysql \
    mysqldump -u elevare_user -pelevare_pass elevare \
    > $BACKUP_DIR/db_$DATE.sql

echo "✨ Backup saved!"
