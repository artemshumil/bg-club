import Database from 'better-sqlite3';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
// Load .env from project root (parent of backend/)
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
// Use absolute path for database to avoid confusion
const databasePath = process.env.DATABASE_PATH
    ? path.resolve(process.env.DATABASE_PATH)
    : path.resolve(__dirname, '../data/app.db');
// Ensure folder exists
const dir = path.dirname(databasePath);
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
}
const db = new Database(databasePath);
export function initDatabase() {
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
    // Migration: add role column if it doesn't exist (for existing databases)
    try {
        db.prepare(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'member'`).run();
    }
    catch (e) {
        // Column already exists, ignore error
    }
    // Migration: add status column if it doesn't exist (for existing databases)
    try {
        db.prepare(`ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'`).run();
    }
    catch (e) {
        // Column already exists, ignore error
    }
    // Migration: add created_at column if it doesn't exist (for existing databases)
    try {
        db.prepare(`ALTER TABLE users ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP`).run();
    }
    catch (e) {
        // Column already exists, ignore error
    }
    // Migration: add profile columns if they don't exist (for existing databases)
    const profileColumns = [
        { name: 'bio', sql: 'bio TEXT' },
        { name: 'phone', sql: 'phone TEXT' },
        { name: 'city', sql: 'city TEXT' },
        { name: 'district', sql: 'district TEXT' },
        { name: 'telegram', sql: 'telegram TEXT' },
        { name: 'telegram_chat_id', sql: 'telegram_chat_id TEXT' }
    ];
    for (const column of profileColumns) {
        try {
            db.prepare(`ALTER TABLE users ADD COLUMN ${column.sql}`).run();
        }
        catch (e) {
            // Column already exists, ignore error
        }
    }
    // Notification preferences table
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
export default db;
//# sourceMappingURL=sqlite.js.map