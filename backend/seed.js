#!/usr/bin/env node

/**
 * Seed script for BG Club database
 * Run with: node seed.js
 */

import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import bcrypt from 'bcrypt';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from parent directory (project root)
dotenv.config({ path: path.resolve(__dirname, '../.env') });

function initDatabase(db) {
  db.prepare(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'member',
    status TEXT DEFAULT 'active',
    bio TEXT,
    phone TEXT,
    city TEXT,
    district TEXT,
    telegram TEXT,
    telegram_chat_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS notification_preferences (
    user_id INTEGER PRIMARY KEY,
    events INTEGER DEFAULT 1,
    polls INTEGER DEFAULT 1,
    announcements INTEGER DEFAULT 1,
    reminders INTEGER DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    date TEXT NOT NULL,
    max_attendees INTEGER
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS event_registrations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(event_id, user_id)
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS polls (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question TEXT NOT NULL,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS poll_options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    poll_id INTEGER NOT NULL,
    text TEXT NOT NULL
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS poll_votes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    poll_id INTEGER NOT NULL,
    option_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(poll_id, user_id)
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS tables (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    capacity INTEGER NOT NULL
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS reservations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    table_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    start_time TEXT NOT NULL,
    end_time TEXT NOT NULL
  )`).run();

  db.prepare(`CREATE TABLE IF NOT EXISTS presence (
    user_id INTEGER PRIMARY KEY,
    is_present INTEGER DEFAULT 0,
    checked_in_at DATETIME,
    checked_out_at DATETIME
  )`).run();
}

function main() {
  const databasePath = process.env.DATABASE_PATH || './data/app.db';
  const fullPath = path.resolve(__dirname, databasePath);

  console.log('Database path:', fullPath);
  console.log('Initializing database...');

  const db = new Database(fullPath);
  initDatabase(db);

  console.log('Seeding database with test data...');

  // Clean existing data
  console.log('Cleaning existing data...');
  const tables = [
    'poll_votes',
    'poll_options',
    'polls',
    'event_registrations',
    'reservations',
    'presence',
    'announcements',
    'events',
    'tables',
    'notification_preferences',
    'users'
  ];

  tables.forEach(table => {
    db.prepare(`DELETE FROM ${table}`).run();
  });

  // Helper to create user
  function createUser(name, email, password, role = 'member', status = 'active', telegramChatId = null) {
    const passwordHash = bcrypt.hashSync(password, 10);
    const info = db.prepare(
      'INSERT INTO users (name, email, password_hash, role, status' +
      (telegramChatId ? ', telegram_chat_id' : '') +
      ') VALUES (?, ?, ?, ?, ?' +
      (telegramChatId ? ', ?' : '') +
      ')'
    ).run(...(telegramChatId ? [name, email, passwordHash, role, status, telegramChatId] : [name, email, passwordHash, role, status]));
    return info.lastInsertRowid;
  }

  // Create admin user
  console.log('Creating admin user...');
  const adminUserId = createUser(
    'Admin',
    'admin@bg-club.local',
    'admin123',
    'admin',
    'active'
  );

  // Create test users
  console.log('Creating test users...');
  const user1Id = createUser('Алексей Иванов', 'alex@example.com', 'user123', 'member', 'active');
  const user2Id = createUser('Мария Петрова', 'maria@example.com', 'user123', 'member', 'active', '123456789');
  const user3Id = createUser('Дмитрий Сидоров', 'dmitry@example.com', 'user123', 'moderator', 'active');
  const user4Id = createUser('Елена Козлова', 'elena@example.com', 'user123', 'member', 'pending');
  const user5Id = createUser('Игорь Николаев', 'igor@example.com', 'user123', 'member', 'active');

  // Create announcements
  console.log('Creating announcements...');
  db.prepare('INSERT INTO announcements (title, content) VALUES (?, ?)').run(
    'Добро пожаловать в Roll&Move!',
    'Наш клуб настольных игр перееезжает в новое помещение по адресу ул. Игры, д. 15. Открытый космический тёррас Feynetha будет представлен нашими модераторами. Приходите поддерживать!'
  );

  db.prepare('INSERT INTO announcements (title, content) VALUES (?, ?)').run(
    'Новые игры в наличии!',
    'Пополнение нашей коллекции: Catan, Terra Mystica, Wingspan, Scythe. Теперь в клубе есть более 200 настольных игр для любой компании.'
  );

  db.prepare('INSERT INTO announcements (title, content) VALUES (?, ?)').run(
    'Вечерняя сессия по пятницам',
    'Каждую пятницу в 19:00 проводим игровую сессию. Для участников предусмотрены закуски и напитки. Запись через календарь событий.'
  );

  // Create events
  console.log('Creating events...');
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  const event1 = db.prepare('INSERT INTO events (title, description, date, max_attendees) VALUES (?, ?, ?, ?)').run(
    'Игровая сессия: Catan',
    'Обучаем и играем в Catan. Все уровни приветствуются!',
    tomorrow.toISOString().slice(0, 16),
    6
  );

  const event2 = db.prepare('INSERT INTO events (title, description, date, max_attendees) VALUES (?, ?, ?, ?)').run(
    'Терраскога 2025',
    'Чемпионат клуба по любимой игре. Вход свободный для всех!',
    nextWeek.toISOString().slice(0, 16),
    12
  );

  const event3 = db.prepare('INSERT INTO events (title, description, date) VALUES (?, ?, ?)').run(
    'Презентация нового expansions',
    'Презентуем новые дополнения для Terra Mystica. Всем invited!',
    nextMonth.toISOString().slice(0, 16)
  );

  // Register some users for events
  console.log('Creating event registrations...');
  db.prepare('INSERT INTO event_registrations (event_id, user_id) VALUES (?, ?)').run(event1.lastInsertRowid, user1Id);
  db.prepare('INSERT INTO event_registrations (event_id, user_id) VALUES (?, ?)').run(event1.lastInsertRowid, user2Id);
  db.prepare('INSERT INTO event_registrations (event_id, user_id) VALUES (?, ?)').run(event2.lastInsertRowid, adminUserId);

  // Create tables
  console.log('Creating tables...');
  db.prepare('INSERT INTO tables (name, capacity) VALUES (?, ?)').run('Красный стол', 4);
  db.prepare('INSERT INTO tables (name, capacity) VALUES (?, ?)').run('Синий стол', 6);
  db.prepare('INSERT INTO tables (name, capacity) VALUES (?, ?)').run('Зелёный стол', 8);

  // Create some reservations
  console.log('Creating reservations...');
  const futureTime = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  db.prepare('INSERT INTO reservations (table_id, user_id, start_time, end_time) VALUES (?, ?, ?, ?)').run(
    1,
    user1Id,
    now.toISOString().slice(0, 16),
    futureTime.toISOString().slice(0, 16)
  );

  // Create active poll
  console.log('Creating poll...');
  const pollResult = db.prepare('INSERT INTO polls (question, is_active) VALUES (?, 1)').run(
    'Какую игру хотите сыграть на следующей встрече?'
  );

  const pollId = pollResult.lastInsertRowid;

  const pollOptions = ['Catan', 'Terra Mystica', 'Scythe', 'Wingspan', 'Другое'];
  pollOptions.forEach((opt) => {
    db.prepare('INSERT INTO poll_options (poll_id, text) VALUES (?, ?)').run(pollId, opt);
  });

  // Add some votes
  db.prepare('INSERT INTO poll_votes (poll_id, option_id, user_id) VALUES (?, ?, ?)').run(pollId, 1, user1Id);
  db.prepare('INSERT INTO poll_votes (poll_id, option_id, user_id) VALUES (?, ?, ?)').run(pollId, 2, user2Id);
  db.prepare('INSERT INTO poll_votes (poll_id, option_id, user_id) VALUES (?, ?, ?)').run(pollId, 1, user3Id);

  // Check-in some users
  console.log('Creating presence records...');
  db.prepare("INSERT INTO presence (user_id, is_present, checked_in_at) VALUES (?, 1, datetime('now'))").run(user1Id);
  db.prepare("INSERT INTO presence (user_id, is_present, checked_in_at) VALUES (?, 1, datetime('now'))").run(user2Id);

  console.log(' Database seeded successfully!');
  console.log('');
  console.log('Test users created:');
  console.log('  Admin: admin@bg-club.local (password: admin123)');
  console.log('  User: alex@example.com (password: user123)');
  console.log('  User: maria@example.com (password: user123)');
  console.log('  User: dmitry@example.com (password: user123) - Moderator');
  console.log('  User: elena@example.com (password: user123) - Pending approval');
  console.log('  User: igor@example.com (password: user123)');
  console.log('');
  console.log('Total: 3 announcements, 3 events, 3 tables, 1 poll created');

  db.close();
}

main();
