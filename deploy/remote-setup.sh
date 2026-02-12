#!/bin/bash
# Скрипт для первичной настройки VPS сервера
# Запускайте на сервере: curl -sL https://your-repo/raw/main/deploy/remote-setup.sh | bash -

set -e

echo "=== Настройка VPS для BG Club ==="

# Обновление системы
echo "Обновление системы..."
apt-get update && apt-get upgrade -y

# Установка Docker
echo "Установка Docker..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    usermod -aG docker $USER
    rm get-docker.sh
fi

# Установка Docker Compose
echo "Установка Docker Compose..."
if ! command -v docker compose &> /dev/null; then
    curl -SL https://github.com/docker/compose/releases/latest/download/docker-compose-linux-$(uname -m) -o /usr/local/bin/docker-compose
    chmod +x /usr/local/bin/docker-compose
fi

# Установка fail2ban для безопасности
echo "Установка fail2ban..."
apt-get install -y fail2ban
systemctl enable fail2ban
systemctl start fail2ban

# Настройка firewall
echo "Настройка firewall..."
apt-get install -y ufw
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp    # SSH
ufw allow 80/tcp    # HTTP
ufw allow 443/tcp   # HTTPS
ufw --force enable

# Создание директории для приложения
echo "Создание директории для приложения..."
mkdir -p ~/apps/bg-club

echo "=== Настройка завершена! ==="
echo "Теперь вы можете:"
echo "1. Добавить SSH ключ для авторизации"
echo "2. Запустить deploy.sh с локальной машины"
