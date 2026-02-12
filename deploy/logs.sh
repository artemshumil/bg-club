#!/bin/bash
# Скрипт для просмотра логов
# Использование: ./deploy/logs.sh user@host.domain [service]

SERVER=$1
PROJECT_NAME="bg-club"
REMOTE_DIR="~/apps/$PROJECT_NAME"
SERVICE=${2:-}

if [ -z "$1" ]; then
    echo "Использование: ./logs.sh user@host.domain [service]"
    echo "Доступные сервисы: backend, frontend, nginx"
    exit 1
fi

if [ -z "$SERVICE" ]; then
    ssh $SERVER "cd $REMOTE_DIR && docker compose logs -f --tail=100"
else
    ssh $SERVER "cd $REMOTE_DIR && docker compose logs -f --tail=100 $SERVICE"
fi
