#!/bin/bash
# Быстрый скрипт для обновления приложения на сервере
# Использование: ./deploy/update.sh user@host.domain

set -e

SERVER=$1
PROJECT_NAME="bg-club"
REMOTE_DIR="~/apps/$PROJECT_NAME"

if [ -z "$1" ]; then
    echo "Использование: ./update.sh user@host.domain"
    exit 1
fi

echo "=== Обновление BG Club ==="

# Копирование только измененных файлов
rsync -avz --progress \
    --exclude 'node_modules' \
    --exclude 'dist' \
    --exclude '.git' \
    --exclude 'data/*.db' \
    --exclude '.env' \
    ./ $SERVER:$REMOTE_DIR/

# Перезапуск контейнеров
ssh $SERVER "cd $REMOTE_DIR && docker compose pull && docker compose up -d --build"

echo "=== Обновление завершено ==="
