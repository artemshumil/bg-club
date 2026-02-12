#!/bin/bash
# Установка SSL сертификата с помощью Let's Encrypt (certbot)
# Использование: ./deploy/ssl-setup.sh user@host.domain your-domain.com

set -e

SERVER=$1
DOMAIN=$2

if [ -z "$1" ] || [ -z "$2" ]; then
    echo "Использование: ./ssl-setup.sh user@host.domain your-domain.com"
    exit 1
fi

echo "=== Установка SSL сертификата для $DOMAIN ==="

# Установка certbot на сервере
ssh $SERVER "sudo apt-get update && sudo apt-get install -y certbot"

# Получение сертификата
ssh $SERVER "sudo certbot certonly --standalone -d $DOMAIN --email admin@$DOMAIN --agree-tos --non-interactive"

# Копирование сертификатов в проект
ssh $SERVER "sudo cp /etc/letsencrypt/live/$DOMAIN/fullchain.pem ~/apps/bg-club/nginx/ssl/cert.pem"
ssh $SERVER "sudo cp /etc/letsencrypt/live/$DOMAIN/privkey.pem ~/apps/bg-club/nginx/ssl/key.pem"

# Установка прав
ssh $SERVER "sudo chown \$USER:\$USER ~/apps/bg-club/nginx/ssl/*.pem"

echo "=== SSL сертификат установлен ==="
echo "Теперь раскомментируйте HTTPS секцию в nginx/nginx.conf и перезапустите:"
echo "  ssh $SERVER 'cd ~/apps/bg-club && docker compose restart nginx'"
