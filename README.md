# BG Club

Roll&Move — клуб настольных игр. Монорепо с React frontend и Express.js backend с SQLite базой данных.

## Структура проекта

```
bg-club/
├── backend/          # Express.js API с SQLite
│   ├── src/
│   │   ├── server.ts    # Точка входа, API endpoints
│   │   ├── sqlite.ts    # Инициализация БД
│   │   ├── telegram.ts   # Telegram интеграция
│   │   └── types.ts     # TypeScript типы
│   ├── data/            # SQLite база данных (создаётся при запуске)
│   └── seed.js          # Скрипт для тестовых данных
├── frontend/         # React SPA с Vite
│   └── src/
│       ├── api/      # API клиент
│       ├── pages/   # Страницы приложения
│       ├── contexts/ # React Context (Auth)
│       └── hooks/    # Custom React hooks
├── .env              # Конфигурация (создаётся из .env.example)
└── package.json        # Корневой package.json с общими скриптами
```

## Быстрый старт

### 1. Установка зависимостей

```bash
npm run install:all
```

### 2. Настройка окружения

Скопируйте `.env.example` в `.env`:

```bash
cp .env.example .env
```

### 3. Генерация тестовых данных

```bash
npm run seed
```

Это создаст:
- **Admin пользователь**: `admin@bg-club.local` / `admin123`
- 5 тестовых пользователей
- 3 объявления
- 3 события
- 3 столика для бронирования
- 1 активный опрос с голосами

### 4. Запуск разработки

```bash
# Запуск всего (backend + frontend)
npm run dev

# Или по отдельности:
npm run dev:backend   # http://localhost:4000
npm run dev:frontend  # http://localhost:5173
```

## Тестовые пользователи

| Email | Пароль | Роль | Статус |
|-------|----------|-------|---------|
| admin@bg-club.local | admin123 | Admin | active |
| alex@example.com | user123 | Member | active |
| maria@example.com | user123 | Member | active |
| dmitry@example.com | user123 | Moderator | active |
| elena@example.com | user123 | Member | pending |
| igor@example.com | user123 | Member | active |

## Доступные скрипты

| Скрипт | Описание |
|--------|----------|
| `npm run install:all` | Установка зависимостей для всех пакетов |
| `npm run dev` | Запуск backend + frontend одновременно |
| `npm run dev:backend` | Запуск только backend |
| `npm run dev:frontend` | Запуск только frontend |
| `npm run build` | Сборка backend |
| `npm run seed` | Генерация тестовых данных в БД |
| `npm run clean` | Очистка временных файлов и БД |
| `npm run setup` | Полная настройка (install + seed) |

## Backend

### Разработка

```bash
cd backend
npm run dev
```

API будет доступен на `http://localhost:4000/api`

### Endpoints

#### Аутентификация
- `POST /api/auth/register` — Регистрация нового пользователя
- `POST /api/auth/login` — Вход в систему
- `GET /api/auth/me` — Получение информации о текущем пользователе
- `PUT /api/auth/profile` — Обновление профиля
- `PUT /api/auth/password` — Смена пароля

#### Объявления
- `GET /api/announcements` — Список объявлений
- `POST /api/announcements` — Создание (требуется auth)
- `DELETE /api/announcements/:id` — Удаление (admin/moderator)

#### События
- `GET /api/events` — Список событий
- `POST /api/events` — Создание события
- `POST /api/events/:id/register` — Регистрация на событие
- `POST /api/events/:id/unregister` — Отмена регистрации
- `GET /api/events/:id/attendees` — Список участников

#### Голосования
- `GET /api/polls/active` — Активное голосование
- `POST /api/polls` — Создание опроса
- `POST /api/polls/:id/vote` — Голосование
- `GET /api/polls/:id/results` — Результаты

#### Столы и бронирования
- `GET /api/tables` — Список столов
- `POST /api/tables` — Добавление стола
- `POST /api/tables/:id/reservations` — Бронирование
- `DELETE /api/reservations/:id` — Отмена брони

#### Присутствие
- `GET /api/presence` — Список присутствующих
- `POST /api/presence/checkin` — Отметка о прибытии
- `POST /api/presence/checkout` — Отметка об уходе

### Переменные окружения

Создайте `.env` файл в корне проекта:

```env
PORT=4000
JWT_SECRET=your_secret_here
DATABASE_PATH=./backend/data/app.db
TELEGRAM_BOT_TOKEN=your_telegram_bot_token  # Опционально
```

#### Настройка Telegram уведомлений

Для получения уведомлений через Telegram:

1. **Создайте бота** через [@BotFather](https://t.me/botfather):
   ```
   /newbot
   BG Club Bot
   ```

2. **Получите токен** бота от BotFather и добавьте в `.env`:
   ```env
   TELEGRAM_BOT_TOKEN=123456789:ABCdefGHIjklMNOpqrsTUVwxyz
   ```

3. **Узнайте свой Chat ID**:
   - Отправьте сообщение вашему боту
   - Перейдите на `https://api.telegram.org/bot<TOKEN>/getUpdates`
   - Найдите `chat.id` в ответе

4. **Привяжите Telegram** к аккаунту:
   - Войдите в приложение
   - Перейдите в профиль
   - Введите username и Telegram Chat ID

После привязки вы будете получать уведомления о:
- Новых событиях
- Напоминаниях о событиях
- Новых опросах
- Регистрации на события
- Новых объявлениях

## Frontend

### Разработка

```bash
cd frontend
npm run dev
```

Приложение будет доступно на `http://localhost:5173`

### Переменные окружения

```env
VITE_API_URL=http://localhost:4000/api
```

### Особенности

- **React 19** с функциональными компонентами и хуками
- **Vite** для быстрой сборки
- **Material-UI v7** для UI компонентов
- **React Query** для кеширования и управления состоянием сервера
- **React Router** для навигации
- **Axios** с интерцепторами для автоматической инъекции JWT

## Деплой

### Docker Compose

```bash
docker compose build
JWT_SECRET=prod_secret docker compose up -d
```

- Frontend: `http://localhost:8080`
- Backend API: `http://localhost:4000/api/health`

### Ручной деплой

**Backend**:
- Собрать: `cd backend && npm run build`
- Запустить: `node dist/server.js`
- SQLite база должна быть доступна по пути из `DATABASE_PATH`

**Frontend**:
- Собрать: `cd frontend && npm run build`
- Разместить статику в `dist/`
- Настроить `VITE_API_URL` на production backend

## Архитектура

### Backend (Express + SQLite)

- **TypeScript** с ES6 modules
- **better-sqlite3** — синхронный API для SQLite
- **JWT** — токены в localStorage, валидация через middleware
- **zod** — валидация запросов
- **bcrypt** — хеширование паролей
- **Telegram Bot API** — опциональные уведомления

### Frontend (React + Vite)

- **React Context** — глобальное состояние аутентификации
- **React Query** — кеширование, авто-рефетч, оптимистичные обновления
- **Protected Routes** — компонент `RequireAuth` для защищённых страниц
- **Axios Interceptors** — автоматическая инъекция JWT из localStorage

### Поток данных

1. Frontend делает API вызовы через `api/` модули
2. Axios интерцептор инъектирует JWT из localStorage
3. Backend валидирует JWT через middleware
4. Backend использует zod для валидации body
5. SQLite операции через better-sqlite3
6. Response кешируется React Query

## Лицензия

ISC
