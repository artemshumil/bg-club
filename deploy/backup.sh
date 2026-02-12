#!/bin/bash
# Скрипт для создания бэкапа базы данных
# Запускать на сервере: ./backup.sh

BACKUP_DIR="$HOME/backups/bg-club"
DB_PATH="$HOME/apps/bg-club/data/app.db"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/db_backup_$TIMESTAMP.db"

# Создание директории для бэкапов
mkdir -p "$BACKUP_DIR"

# Копирование базы данных
if [ -f "$DB_PATH" ]; then
    cp "$DB_PATH" "$BACKUP_FILE"
    gzip "$BACKUP_FILE"
    echo "Бэкап создан: ${BACKUP_FILE}.gz"

    # Удаление бэкапов старше 30 дней
    find "$BACKUP_DIR" -name "db_backup_*.db.gz" -mtime +30 -delete
    echo "Старые бэкапы удалены"
else
    echo "Ошибка: Файл базы данных не найден: $DB_PATH"
    exit 1
fi
