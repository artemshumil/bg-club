#!/usr/bin/env node

/**
 * Seed script for BG Club database
 * Run with: node seed.js
 */

import { initDatabase } from './src/sqlite.js';

function main() {
  console.log('Initializing database...');
  initDatabase();

  const db = require('better-sqlite3')('./data/app.db');

  console.log('Seeding database with test data...');

  // Clean existing data
  console.log('Cleaning existing data...');
  db.prepare('DELETE FROM poll_votes').run();
  db.prepare('DELETE FROM poll_options').run();
  db.prepare('DELETE FROM polls').run();
  db.prepare('DELETE FROM event_registrations').run();
  db.prepare('DELETE FROM reservations').run();
  db.prepare('DELETE FROM presence').run();
  db.prepare('DELETE FROM announcements').run();
  db.prepare('DELETE FROM events').run();
  db.prepare('DELETE FROM tables').run();
  db.prepare('DELETE FROM notification_preferences').run();
  db.prepare('DELETE FROM users WHERE id > 1').run();

  // Helper to create user
  function createUser(name, email, password, role = 'member', status = 'active', telegramChatId = null) {
    const bcrypt = require('bcrypt');
    const passwordHash = bcrypt.hashSync(password, 10);
    const info = db.prepare('INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?)')
      .run(name, email, passwordHash, role, status);
    return info.lastInsertRowid;
  }

  // Create admin user
  console.log('Creating admin user...');
  const adminUserId = createUser(
    'Admin',
    'admin@bg-club.local',
    'admin123',
    'admin',
    'active',
    null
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
  const ann1 = db.prepare('INSERT INTO announcements (title, content) VALUES (?, ?)').run(
    'Добро пожаловать в Roll&Move!',
    'Наш клуб настольных игр перееезжает в новое помещение по адресу ул. Игры, д. 15. Открытый космический тёррас Feynetha будет представлен нашими модераторами. Приходите поддерживать!'
  );

  const ann2 = db.prepare('INSERT INTO announcements (title, content) VALUES (?, ?)').run(
    'Новые игры в наличии!',
    'Пополнение нашей коллекции: Catan, Terra Mystica, Wingspan, Scythe. Теперь в клубе есть более 200 настольных игр для любой компании.'
  );

  const ann3 = db.prepare('INSERT INTO announcements (title, content) VALUES (?, ?)').run(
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
  const pollId = db.prepare('INSERT INTO polls (question, is_active) VALUES (?, 1)').run(
    'Какую игру хотите сыграть на следующей встрече?'
  );

  const pollOptions = ['Catan', 'Terra Mystica', 'Scythe', 'Wingspan', 'Другое'];
  pollOptions.forEach((opt) => {
    db.prepare('INSERT INTO poll_options (poll_id, text) VALUES (?, ?)').run(pollId.lastInsertRowid, opt);
  });

  // Add some votes
  db.prepare('INSERT INTO poll_votes (poll_id, option_id, user_id) VALUES (?, ?, ?)').run(pollId.lastInsertRowid, 1, user1Id);
  db.prepare('INSERT INTO poll_votes (poll_id, option_id, user_id) VALUES (?, ?, ?)').run(pollId.lastInsertRowid, 2, user2Id);
  db.prepare('INSERT INTO poll_votes (poll_id, option_id, user_id) VALUES (?, ?, ?)').run(pollId.lastInsertRowid, 1, user3Id);

  // Check-in some users
  console.log('Creating presence records...');
  db.prepare("INSERT INTO presence (user_id, is_present, checked_in_at) VALUES (?, 1, datetime('now'))").run(user1Id);
  db.prepare("INSERT INTO presence (user_id, is_present, checked_in_at) VALUES (?, 1, datetime('now'))").run(user2Id);

  console.log('✅ Database seeded successfully!');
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
}

main();
