# План деплоя BG Club на VPS сервер

## Содержание
1. [Выбор хостинга](#выбор-хостинга)
2. [Первичная настройка сервера](#первичная-настройка-сервера)
3. [Деплой приложения](#деплой-приложения)
4. [Настройка SSL](#настройка-ssl)
5. [Обслуживание](#обслуживание)

---

## Выбор хостинга

### Рекомендуемые провайдеры в РФ (2026)

| Провайдер | Мин. цена | Особенности |
|-----------|-----------|-------------|
| **SprintHost** | от 91 ₽/мес | Самый дешевый, 10 Gbit/s порт |
| **FirstByte** | ~200 ₽/мес | Рейтинг 4.41, стабильный |
| **JustHost** | ~200 ₽/мес | Рейтинг 4.53, хороший баланс |
| **RUVDS** | ~250 ₽/мес | Рейтинг 4.15, популярный |
| **Timeweb** | ~300 ₽/мес | Популярный, хорошая поддержка |

### Минимальные требования к серверу

- **CPU**: 1 ядро
- **RAM**: 512 MB - 1 GB
- **Disk**: 10 GB
- **OS**: Ubuntu 22.04/24.04 или Debian 12

### Рекомендуемые параметры

- **CPU**: 2 ядра
- **RAM**: 2 GB
- **Disk**: 20 GB SSD

**Источники:**
- [Рейтинг дешевых VPS на DTF](https://dtf.ru/top-raiting/4572131-luchshie-deshevye-vps-vds-2026-godu)
- [Обзор VPS на vc.ru](https://vc.ru/top-raiting/2628093-luchshie-vps-v-rossii-top-11-provayderov)
- [Рейтинг на Hostings.info](https://ru.hostings.info/hostings/rating/desheviy-vps-hosting)

---

## Первичная настройка сервера

### 1. После покупки VPS

Подключитесь к серверу по SSH:
```bash
ssh root@your-server-ip
```

### 2. Обновите систему

```bash
apt-get update && apt-get upgrade -y
```

### 3. Создайте пользователя для деплоя (рекомендуется)

```bash
adduser deploy
usermod -aG sudo deploy
usermod -aG docker deploy
```

### 4. Настройте SSH ключи

**На локальной машине:**
```bash
ssh-copy-id deploy@your-server-ip
```

### 5. Запустите скрипт автоматической настройки

```bash
curl -sL https://your-repo/raw/main/deploy/remote-setup.sh | bash
```

Или вручную выполните шаги из `deploy/remote-setup.sh`:
- Установка Docker
- Установка Docker Compose
- Настройка firewall (UFW)
- Установка fail2ban

---

## Деплой приложения

### Способ 1: Автоматический деплой (рекомендуется)

**На локальной машине:**

```bash
# Из корня проекта
./deploy.sh deploy@your-server-ip
```

Скрипт выполнит:
1. Сборку Docker образов
2. Копирование файлов на сервер
3. Создание .env с уникальным JWT_SECRET
4. Запуск контейнеров

### Способ 2: Ручной деплой

**1. Копирование файлов на сервер:**
```bash
rsync -avz --progress \
  --exclude 'node_modules' \
  --exclude 'dist' \
  --exclude '.git' \
  --exclude 'data/*.db' \
  ./ deploy@your-server-ip:~/apps/bg-club/
```

**2. Подключение к серверу:**
```bash
ssh deploy@your-server-ip
cd ~/apps/bg-club
```

**3. Создание .env файла:**
```bash
cat > .env << EOF
JWT_SECRET=$(openssl rand -base64 32)
EOF
```

**4. Запуск контейнеров:**
```bash
docker compose -f docker-compose.prod.yml up -d --build
```

**5. Проверка статуса:**
```bash
docker compose ps
docker compose logs -f
```

### Доступ к приложению

После деплоя:
- **Frontend**: http://your-server-ip
- **Backend API**: http://your-server-ip/api
- **Health check**: http://your-server-ip/api/health

---

## Настройка SSL (опционально)

### Для домена

Если у вас есть домен, настройте SSL с Let's Encrypt:

**На локальной машине:**
```bash
./deploy/ssl-setup.sh deploy@your-server-ip your-domain.com
```

### Ручная настройка SSL

**На сервере:**
```bash
# Установка certbot
sudo apt-get install -y certbot

# Получение сертификата
sudo certbot certonly --standalone -d your-domain.com

# Копирование сертификатов
mkdir -p ~/apps/bg-club/nginx/ssl
sudo cp /etc/letsencrypt/live/your-domain.com/fullchain.pem ~/apps/bg-club/nginx/ssl/cert.pem
sudo cp /etc/letsencrypt/live/your-domain.com/privkey.pem ~/apps/bg-club/nginx/ssl/key.pem
sudo chown $USER:$USER ~/apps/bg-club/nginx/ssl/*.pem
```

Затем раскомментируйте HTTPS секцию в `nginx/nginx.conf` и перезапустите:
```bash
docker compose restart nginx
```

---

## Обслуживание

### Просмотр логов

```bash
# С локальной машины
./deploy/logs.sh deploy@your-server-ip

# Логи конкретного сервиса
./deploy/logs.sh deploy@your-server-ip backend

# Или напрямую на сервере
ssh deploy@your-server-ip "cd ~/apps/bg-club && docker compose logs -f"
```

### Обновление приложения

```bash
# С локальной машины
./deploy/update.sh deploy@your-server-ip
```

### Резервное копирование базы данных

**На сервере:**
```bash
cd ~/apps/bg-club/deploy
./backup.sh
```

Бэкапы сохраняются в `~/backups/bg-club/` и автоматически удаляются через 30 дней.

### Восстановление из бэкапа

```bash
# Остановить контейнеры
docker compose stop backend

# Восстановить базу
cp ~/backups/bg-club/db_backup_YYYYMMDD_HHMMSS.db.gz ~/apps/bg-club/data/
gunzip ~/apps/bg-club/data/db_backup_*.db.gz

# Запустить контейнеры
docker compose start backend
```

### Перезапуск контейнеров

```bash
ssh deploy@your-server-ip "cd ~/apps/bg-club && docker compose restart"
```

### Остановка приложения

```bash
ssh deploy@your-server-ip "cd ~/apps/bg-club && docker compose down"
```

---

## Структура файлов деплоя

```
bg-club/
├── deploy.sh                 # Главный скрипт деплоя
├── deploy/
│   ├── remote-setup.sh       # Настройка сервера
│   ├── update.sh             # Быстрое обновление
│   ├── backup.sh             # Бэкап базы данных
│   ├── logs.sh              # Просмотр логов
│   └── ssl-setup.sh         # Установка SSL
├── docker-compose.prod.yml   # Production конфигурация
├── nginx/
│   └── nginx.conf           # Nginx конфигурация
├── backend/
│   ├── Dockerfile           # Multi-stage build
│   └── .dockerignore
└── frontend/
    ├── Dockerfile           # Multi-stage build
    └── .dockerignore
```

---

## Безопасность

1. **Используйте SSH ключи вместо паролей**
2. **Измените стандартный SSH порт** (опционально)
3. **Установите fail2ban** - уже включено в remote-setup.sh
4. **Используйте сложный JWT_SECRET** - автоматически генерируется при деплое
5. **Настройте SSL для production**
6. **Регулярно обновляйте систему**: `apt-get update && apt-get upgrade`

---

## Troubleshooting

### Контейнеры не запускаются

```bash
# Проверить статус
docker compose ps

# Посмотреть логи
docker compose logs backend
docker compose logs frontend
```

### Проблемы с базой данных

```bash
# Проверить права на файл базы
ls -la ~/apps/bg-club/data/

# Пересоздать volume
docker compose down -v
docker compose up -d
```

### Nginx ошибки

```bash
# Проверить конфигурацию
docker compose exec nginx nginx -t

# Перезапустить nginx
docker compose restart nginx
```

### Нет доступа к приложению

Проверьте firewall:
```bash
sudo ufw status
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
```

---

## Быстрая шпаргалка

```bash
# Деплой
./deploy.sh deploy@server-ip

# Обновление
./deploy/update.sh deploy@server-ip

# Логи
./deploy/logs.sh deploy@server-ip [service]

# SSL
./deploy/ssl-setup.sh deploy@server-ip domain.com

# Подключение к серверу
ssh deploy@server-ip

# Статус контейнеров
ssh deploy@server-ip "cd ~/apps/bg-club && docker compose ps"

# Рестарт контейнеров
ssh deploy@server-ip "cd ~/apps/bg-club && docker compose restart"
```
