import dotenv from 'dotenv';
import bcrypt from 'bcrypt';
import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const db = new Database('./data/app.db');

const email = 'admin@bg-club.local';
const password = 'admin123';
const passwordHash = bcrypt.hashSync(password, 10);

console.log('Generated hash:', passwordHash);

// Check if admin exists
const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);

if (existing) {
  console.log('Admin user already exists, updating password...');
  db.prepare('UPDATE users SET password_hash = ? WHERE email = ?').run(passwordHash, email);
} else {
  console.log('Creating admin user...');
  db.prepare('INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)')
    .run('Admin', email, passwordHash, 'admin', 'active');
}

console.log('Done! Use admin@bg-club.local / admin123 to login.');
db.close();
