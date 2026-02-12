#!/bin/bash
# Скрипт для деплоя приложения на VPS сервер
# Использование: ./deploy.sh user@host.domain

set -e

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Проверка аргументов
if [ -z "$1" ]; then
    echo -e "${RED}Ошибка: Не указан хост для деплоя${NC}"
    echo "Использование: ./deploy.sh user@host.domain"
    exit 1
fi

SERVER=$1
PROJECT_NAME="bg-club"
REMOTE_DIR="~/apps/$PROJECT_NAME"

echo -e "${GREEN}=== Деплой BG Club на $SERVER ===${NC}"

# Шаг 1: Сборка Docker образов локально
echo -e "\n${YELLOW}[1/6] Сборка Docker образов...${NC}"
docker compose build

# Шаг 2: Создание директории на сервере
echo -e "\n${YELLOW}[2/6] Подготовка сервера...${NC}"
ssh $SERVER "mkdir -p $REMOTE_DIR"

# Шаг 3: Копирование файлов на сервер
echo -e "\n${YELLOW}[3/6] Копирование файлов на сервер...${NC}"
rsync -avz --progress \
    --exclude 'node_modules' \
    --exclude 'dist' \
    --exclude '.git' \
    --exclude 'data/*.db' \
    --exclude '.env' \
    --exclude '.DS_Store' \
    ./ $SERVER:$REMOTE_DIR/

# Шаг 4: Создание .env файла на сервере
echo -e "\n${YELLOW}[4/6] Настройка переменных окружения...${NC}"
ssh $SERVER "cat > $REMOTE_DIR/.env << 'ENVEOF'
# Сгенерировано deploy.sh - $(date)
# Измените JWT_SECRET на уникальное значение!
JWT_SECRET=\$(openssl rand -base64 32)
ENVEOF"

# Шаг 5: Запуск Docker Compose на сервере
echo -e "\n${YELLOW}[5/6] Запуск контейнеров...${NC}"
ssh $SERVER "cd $REMOTE_DIR && JWT_SECRET=\$(openssl rand -base64 32) docker compose down && JWT_SECRET=\$(openssl rand -base64 32) docker compose up -d --build"

# Шаг 6: Проверка статуса
echo -e "\n${YELLOW}[6/6] Проверка статуса контейнеров...${NC}"
ssh $SERVER "cd $REMOTE_DIR && docker compose ps"

echo -e "\n${GREEN}=== Деплой завершен! ===${NC}"
echo -e "Приложение доступно по адресу: http://$SERVER:8080"
echo -e "\nДля просмотра логов:"
echo -e "  ssh $SERVER 'cd $REMOTE_DIR && docker compose logs -f'"
