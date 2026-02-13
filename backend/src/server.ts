import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import { z } from 'zod';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import db, { initDatabase } from './sqlite.js';
import * as telegram from './telegram.js';
import type {
  UserRole,
  AuthUser,
  JwtPayload,
  RegisterInput,
  LoginInput,
  UpdateProfileInput,
  ChangePasswordInput,
  CreateAnnouncementInput,
  CreateEventInput,
  CreatePollInput,
  VoteInput,
  CreateTableInput,
  CreateReservationInput,
  UpdateNotificationPreferencesInput,
  UserWithNotificationPrefs,
  NotificationPreferences,
} from './types.js';

// Note: dotenv is already configured in sqlite.ts with correct path to project root .env

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_change_me';

// Ensure tables exist
initDatabase();

// Extend Express Request type
interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

function generateToken(user: AuthUser): string {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email, role: user.role || 'member', status: user.status || 'active' },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function authMiddleware(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;

    // Check user status from database
    const user = db.prepare(
      'SELECT id, name, email, role, status FROM users WHERE id = ?'
    ).get(payload.id) as AuthUser | undefined;

    if (!user) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    if (user.status === 'pending') {
      res.status(403).json({ error: 'Registration pending approval', status: 'pending' });
      return;
    }

    if (user.status === 'rejected') {
      res.status(403).json({ error: 'Registration rejected', status: 'rejected' });
      return;
    }

    req.user = user;
    next();
  } catch (e) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

function requireRole(allowedRoles: UserRole[]): (req: AuthenticatedRequest, res: Response, next: NextFunction) => void {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const userRole = req.user.role || 'member';
    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    next();
  };
}

// Auth routes
app.post('/api/auth/register', (req: Request, res: Response) => {
  const schema = z.object({
    name: z.string().min(1),
    email: z.string().email(),
    password: z.string().min(6),
    adminCode: z.string().optional()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { name, email, password, adminCode } = parsed.data as RegisterInput;

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ error: 'Email already registered' });
    return;
  }

  // Check admin secret code for admin role
  let role: UserRole = 'member';
  let status: 'pending' | 'active' = 'pending';
  const ADMIN_SECRET = process.env.ADMIN_SECRET || 'bg-admin-2024';

  if (adminCode === ADMIN_SECRET) {
    const existingAdmin = db.prepare("SELECT 1 FROM users WHERE role = 'admin'").get();
    if (!existingAdmin) {
      role = 'admin';
      status = 'active';
    } else {
      res.status(400).json({ error: 'Admin already exists' });
      return;
    }
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const info = db
    .prepare('INSERT INTO users (name, email, password_hash, role, status) VALUES (?, ?, ?, ?, ?)')
    .run(name, email, passwordHash, role, status);

  const user = db
    .prepare('SELECT id, name, email, role, status FROM users WHERE id = ?')
    .get(info.lastInsertRowid) as AuthUser;

  const token = generateToken(user);
  res.json({ user, token });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string().min(6)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { email, password } = parsed.data as LoginInput;

  const user = db
    .prepare('SELECT id, name, email, password_hash, role, status FROM users WHERE email = ?')
    .get(email) as { id: number; name: string; email: string; password_hash: string; role: UserRole; status: 'pending' | 'active' | 'rejected' } | undefined;

  if (!user) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  const ok = bcrypt.compareSync(password, user.password_hash);
  if (!ok) {
    res.status(401).json({ error: 'Invalid credentials' });
    return;
  }

  if (user.status === 'pending') {
    res.status(403).json({ error: 'Registration pending approval', status: 'pending' });
    return;
  }

  if (user.status === 'rejected') {
    res.status(403).json({ error: 'Registration rejected', status: 'rejected' });
    return;
  }

  const token = generateToken(user);
  res.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status },
    token
  });
});

app.get('/api/auth/me', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const user = db
    .prepare(
      'SELECT id, name, email, role, status, bio, phone, city, district, telegram, telegram_chat_id FROM users WHERE id = ?'
    )
    .get(req.user!.id) as Record<string, unknown>;

  // Get notification preferences
  let notifPrefs = db
    .prepare('SELECT events, polls, announcements, reminders FROM notification_preferences WHERE user_id = ?')
    .get(req.user!.id) as NotificationPreferences | undefined;

  if (!notifPrefs) {
    // Create default preferences
    db.prepare('INSERT INTO notification_preferences (user_id) VALUES (?)').run(req.user!.id);
    notifPrefs = { events: 1, polls: 1, announcements: 1, reminders: 1 };
  }

  res.json({ user: { ...user, notification_preferences: notifPrefs } });
});

// Update profile
app.put('/api/auth/profile', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    name: z.string().min(1).optional(),
    bio: z.string().max(500).optional(),
    phone: z.string().regex(/^\+?\d{10,15}$/).optional().nullable(),
    city: z.string().max(100).optional().nullable(),
    district: z.string().max(100).optional().nullable(),
    telegram: z.string().regex(/^@?[\w]{5,32}$/).optional().nullable(),
    telegram_chat_id: z.string().optional().nullable()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { name, bio, phone, city, district, telegram, telegram_chat_id } = parsed.data as UpdateProfileInput;

  const updates: string[] = [];
  const values: unknown[] = [];

  if (name !== undefined) {
    updates.push('name = ?');
    values.push(name);
  }

  if (bio !== undefined) {
    updates.push('bio = ?');
    values.push(bio);
  }

  if (phone !== undefined) {
    updates.push('phone = ?');
    values.push(phone);
  }

  if (city !== undefined) {
    updates.push('city = ?');
    values.push(city);
  }

  if (district !== undefined) {
    updates.push('district = ?');
    values.push(district);
  }

  if (telegram !== undefined) {
    updates.push('telegram = ?');
    values.push(telegram);
  }

  if (telegram_chat_id !== undefined) {
    updates.push('telegram_chat_id = ?');
    values.push(telegram_chat_id);
  }

  if (updates.length === 0) {
    res.status(400).json({ error: 'No fields to update' });
    return;
  }

  values.push(req.user!.id);
  db.prepare(`UPDATE users SET ${updates.join(', ')} WHERE id = ?`).run(...values);

  const user = db
    .prepare(
      'SELECT id, name, email, role, bio, phone, city, district, telegram, telegram_chat_id FROM users WHERE id = ?'
    )
    .get(req.user!.id) as Record<string, unknown>;

  res.json({ user });
});

// Change password
app.put('/api/auth/password', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    currentPassword: z.string().min(6),
    newPassword: z.string().min(6)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { currentPassword, newPassword } = parsed.data as ChangePasswordInput;

  const user = db
    .prepare('SELECT id, password_hash FROM users WHERE id = ?')
    .get(req.user!.id) as { password_hash: string };

  const ok = bcrypt.compareSync(currentPassword, user.password_hash);
  if (!ok) {
    res.status(401).json({ error: 'Current password is incorrect' });
    return;
  }

  const passwordHash = bcrypt.hashSync(newPassword, 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, req.user!.id);

  res.json({ success: true });
});

// Announcements
app.get('/api/announcements', (_req: Request, res: Response) => {
  const items = db
    .prepare('SELECT id, title, content, created_at FROM announcements ORDER BY created_at DESC')
    .all();
  res.json(items);
});

app.post('/api/announcements', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    title: z.string().min(1),
    content: z.string().min(1)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { title, content } = parsed.data as CreateAnnouncementInput;

  const info = db.prepare('INSERT INTO announcements (title, content) VALUES (?, ?)').run(title, content);
  const row = db
    .prepare('SELECT id, title, content, created_at FROM announcements WHERE id = ?')
    .get(info.lastInsertRowid) as { id: number; title: string; content: string; created_at: string };

  // Send Telegram notifications
  const users = getUsersWithNotificationPrefs('announcements');
  await sendNotificationToUsers(users, (user) =>
    telegram.sendAnnouncementNotification(user.telegram_chat_id, row)
  );

  res.json(row);
});

app.delete('/api/announcements/:id', authMiddleware, (req: Request, res: Response) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM announcements WHERE id = ?').run(id);
  res.json({ success: true });
});

// Events and registrations
app.get('/api/events', (req: Request, res: Response) => {
  const events = db
    .prepare(`SELECT id, title, description, date, max_attendees FROM events ORDER BY date DESC`)
    .all();

  const eventIds = events.map(e => (e as { id: number }).id);
  const counts = db
    .prepare(
      `SELECT event_id, COUNT(*) as count FROM event_registrations WHERE event_id IN (${eventIds.map(() => '?').join(',') || 'NULL'}) GROUP BY event_id`
    )
    .all(...eventIds) as { event_id: number; count: number }[];

  const map = new Map(counts.map((c) => [c.event_id, c.count]));

  // Get user registrations if authenticated
  let userRegistrations: number[] = [];
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (token) {
    try {
      const payload = jwt.verify(token, JWT_SECRET) as JwtPayload;
      userRegistrations = db
        .prepare('SELECT event_id FROM event_registrations WHERE user_id = ?')
        .all(payload.id) as { event_id: number }[];
    } catch {
      // Invalid token - ignore
    }
  }

  const userRegSet = new Set(userRegistrations.map((r) => r.event_id));

  // Get attendees for each event
  const eventsWithCounts = events.map((e) => {
    const event = e as { id: number; title: string; description: string; date: string; max_attendees: number | null };
    const eventAttendees = db
      .prepare(`SELECT er.id, u.name FROM event_registrations er JOIN users u ON u.id = er.user_id WHERE er.event_id = ? LIMIT 5`)
      .all(e.id) as { id: number; name: string }[];

    return {
      ...event,
      registered_count: map.get(event.id) || 0,
      user_registered: userRegSet.has(event.id),
      attendees: eventAttendees.map((a) => ({ id: a.id, name: a.name }))
    };
  });

  res.json(eventsWithCounts);
});

app.post('/api/events', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    title: z.string().min(1),
    description: z.string().default(''),
    date: z.string().min(1),
    max_attendees: z.number().int().positive().optional()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { title, description, date, max_attendees } = parsed.data as CreateEventInput;

  const info = db
    .prepare('INSERT INTO events (title, description, date, max_attendees) VALUES (?, ?, ?, ?)')
    .run(title, description, date, max_attendees ?? null);

  const row = db
    .prepare('SELECT id, title, description, date, max_attendees FROM events WHERE id = ?')
    .get(info.lastInsertRowid) as telegram.Event;

  // Send Telegram notifications
  const users = getUsersWithNotificationPrefs('events');
  await sendNotificationToUsers(users, (user) => telegram.sendEventNotification(user.telegram_chat_id, row, 'new'));

  res.json(row);
});

app.get('/api/events/:id/attendees', (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const attendees = db
    .prepare(`SELECT u.id, u.name, u.email FROM event_registrations er JOIN users u ON u.id = er.user_id WHERE er.event_id = ?`)
    .all(id);
  res.json(attendees);
});

app.post('/api/events/:id/register', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);

  const existing = db
    .prepare('SELECT 1 FROM event_registrations WHERE event_id = ? AND user_id = ?')
    .get(id, req.user!.id);

  if (existing) {
    res.json({ success: true });
    return;
  }

  const event = db
    .prepare('SELECT id, title, date, max_attendees FROM events WHERE id = ?')
    .get(id) as telegram.Event | undefined;

  if (!event) {
    res.status(404).json({ error: 'Event not found' });
    return;
  }

  if (event.max_attendees) {
    const countResult = db
      .prepare('SELECT COUNT(*) as c FROM event_registrations WHERE event_id = ?')
      .get(id) as { c: number };

    if (countResult.c >= event.max_attendees) {
      res.status(400).json({ error: 'Event is full' });
      return;
    }
  }

  db.prepare('INSERT INTO event_registrations (event_id, user_id) VALUES (?, ?)').run(id, req.user!.id);

  // Send confirmation notification to user
  const user = db
    .prepare('SELECT telegram_chat_id FROM users WHERE id = ?')
    .get(req.user!.id) as { telegram_chat_id: string } | undefined;

  if (user?.telegram_chat_id) {
    const prefs = db
      .prepare('SELECT reminders FROM notification_preferences WHERE user_id = ?')
      .get(req.user!.id) as { reminders: number } | undefined;

    if (prefs && prefs.reminders) {
      await telegram.sendRegistrationNotification(user.telegram_chat_id, event, 'registered');
    }
  }

  res.json({ success: true });
});

app.post('/api/events/:id/unregister', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM event_registrations WHERE event_id = ? AND user_id = ?').run(id, req.user!.id);
  res.json({ success: true });
});

// Polls
app.get('/api/polls/active', (_req: Request, res: Response) => {
  const poll = db
    .prepare('SELECT id, question, created_at FROM polls WHERE is_active = 1 ORDER BY created_at DESC LIMIT 1')
    .get() as { id: number; question: string; created_at: string } | undefined;

  if (!poll) {
    res.json(null);
    return;
  }

  const options = db
    .prepare('SELECT id, text FROM poll_options WHERE poll_id = ?')
    .all(poll.id);

  res.json({ ...poll, options });
});

app.post('/api/polls', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    question: z.string().min(1),
    options: z.array(z.string().min(1)).min(2)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { question, options } = parsed.data as CreatePollInput;

  // deactivate previous
  db.prepare('UPDATE polls SET is_active = 0 WHERE is_active = 1').run();

  const info = db.prepare('INSERT INTO polls (question, is_active) VALUES (?, 1)').run(question);
  const pollId = info.lastInsertRowid as number;

  const insertOpt = db.prepare('INSERT INTO poll_options (poll_id, text) VALUES (?, ?)');
  options.forEach((opt) => insertOpt.run(pollId, opt));

  const opts = db
    .prepare('SELECT id, text FROM poll_options WHERE poll_id = ?')
    .all(pollId) as { id: number; text: string }[];

  const poll = { id: pollId, question, options: opts };

  // Send Telegram notifications
  const users = getUsersWithNotificationPrefs('polls');
  await sendNotificationToUsers(users, (user) => telegram.sendPollNotification(user.telegram_chat_id, poll));

  res.json(poll);
});

app.post('/api/polls/:id/vote', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    optionId: z.number().int().positive()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const pollId = Number(req.params.id);
  const { optionId } = parsed.data as VoteInput;

  const opt = db
    .prepare('SELECT id FROM poll_options WHERE id = ? AND poll_id = ?')
    .get(optionId, pollId) as { id: number } | undefined;

  if (!opt) {
    res.status(400).json({ error: 'Invalid option' });
    return;
  }

  // one vote per user per poll
  db.prepare('DELETE FROM poll_votes WHERE poll_id = ? AND user_id = ?').run(pollId, req.user!.id);
  db.prepare('INSERT INTO poll_votes (poll_id, option_id, user_id) VALUES (?, ?, ?)').run(
    pollId,
    optionId,
    req.user!.id
  );

  res.json({ success: true });
});

app.get('/api/polls/:id/results', (req: Request, res: Response) => {
  const pollId = Number(req.params.id);
  const rows = db
    .prepare(
      `SELECT o.id as option_id, o.text, COUNT(v.id) as votes
    FROM poll_options o
    LEFT JOIN poll_votes v ON v.option_id = o.id
    WHERE o.poll_id = ?
    GROUP BY o.id, o.text
    ORDER BY votes DESC`
    )
    .all(pollId);

  res.json(rows);
});

// Tables & reservations
app.get('/api/tables', (_req: Request, res: Response) => {
  const tables = db.prepare('SELECT id, name, capacity FROM tables ORDER BY id ASC').all();
  const reservations = db
    .prepare("SELECT id, table_id, user_id, start_time, end_time FROM reservations WHERE end_time > datetime('now')")
    .all();

  res.json({ tables, reservations });
});

app.post('/api/tables', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    name: z.string().min(1),
    capacity: z.number().int().positive()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { name, capacity } = parsed.data as CreateTableInput;

  const info = db.prepare('INSERT INTO tables (name, capacity) VALUES (?, ?)').run(name, capacity);
  const row = db
    .prepare('SELECT id, name, capacity FROM tables WHERE id = ?')
    .get(info.lastInsertRowid);

  res.json(row);
});

// Delete table (admin/moderator only)
app.delete(
  '/api/admin/tables/:id',
  authMiddleware,
  requireRole(['admin', 'moderator']),
  (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const info = db.prepare('DELETE FROM tables WHERE id = ?').run(id);

    if (info.changes === 0) {
      res.status(404).json({ error: 'Table not found' });
      return;
    }

    res.json({ success: true });
  }
);

app.post('/api/tables/:id/reservations', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    start_time: z.string().min(1),
    end_time: z.string().min(1)
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const tableId = Number(req.params.id);
  const { start_time, end_time } = parsed.data as CreateReservationInput;

  // simple overlap check
  const overlap = db
    .prepare(`SELECT 1 FROM reservations WHERE table_id = ? AND NOT (end_time <= ? OR start_time >= ?)`)
    .get(tableId, start_time, end_time) as unknown | undefined;

  if (overlap) {
    res.status(400).json({ error: 'Time slot already reserved' });
    return;
  }

  const info = db
    .prepare('INSERT INTO reservations (table_id, user_id, start_time, end_time) VALUES (?, ?, ?, ?)')
    .run(tableId, req.user!.id, start_time, end_time);

  const row = db
    .prepare('SELECT id, table_id, user_id, start_time, end_time FROM reservations WHERE id = ?')
    .get(info.lastInsertRowid);

  res.json(row);
});

app.delete('/api/reservations/:id', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);

  // allow owner to cancel
  const r = db
    .prepare('SELECT user_id FROM reservations WHERE id = ?')
    .get(id) as { user_id: number } | undefined;

  if (!r) {
    res.status(404).json({ error: 'Not found' });
    return;
  }

  if (r.user_id !== req.user!.id) {
    res.status(403).json({ error: 'Forbidden' });
    return;
  }

  db.prepare('DELETE FROM reservations WHERE id = ?').run(id);
  res.json({ success: true });
});

// Presence
app.get('/api/presence', (_req: Request, res: Response) => {
  const rows = db
    .prepare(
      'SELECT p.user_id, u.name, p.checked_in_at FROM presence p JOIN users u ON u.id = p.user_id WHERE p.is_present = 1 ORDER BY p.checked_in_at DESC'
    )
    .all();

  res.json(rows);
});

app.post('/api/presence/checkin', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const existing = db
    .prepare('SELECT is_present FROM presence WHERE user_id = ?')
    .get(req.user!.id) as { is_present: number } | undefined;

  if (existing && existing.is_present === 1) {
    res.json({ success: true });
    return;
  }

  if (existing) {
    db.prepare("UPDATE presence SET is_present = 1, checked_in_at = datetime('now'), checked_out_at = NULL WHERE user_id = ?").run(
      req.user!.id
    );
  } else {
    db.prepare("INSERT INTO presence (user_id, is_present, checked_in_at) VALUES (?, 1, datetime('now'))").run(
      req.user!.id
    );
  }

  res.json({ success: true });
});

app.post('/api/presence/checkout', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  db.prepare("UPDATE presence SET is_present = 0, checked_out_at = datetime('now') WHERE user_id = ?").run(req.user!.id);
  res.json({ success: true });
});

// === NOTIFICATION TRIGGERS ===

// Helper function to get users with notification preferences
function getUsersWithNotificationPrefs(type: 'events' | 'polls' | 'announcements'): UserWithNotificationPrefs[] {
  return db
    .prepare(
      `
    SELECT u.id, u.telegram_chat_id, u.name, np.events, np.polls, np.announcements
    FROM users u
    LEFT JOIN notification_preferences np ON np.user_id = u.id
    WHERE u.telegram_chat_id IS NOT NULL
    AND u.telegram_chat_id != ''
    AND (${type} = 1 OR np.${type} = 1)
  `
    )
    .all() as UserWithNotificationPrefs[];
}

// Helper function to send notifications to multiple users
async function sendNotificationToUsers<T extends unknown>(
  users: UserWithNotificationPrefs[],
  notificationFn: (user: UserWithNotificationPrefs) => Promise<T>
): Promise<Array<{ userId: number; success: boolean; error?: string }>> {
  const results: Array<{ userId: number; success: boolean; error?: string }> = [];

  for (const user of users) {
    try {
      const result = await notificationFn(user);
      results.push({ userId: user.id, success: (result as { ok: boolean }).ok });
    } catch (error) {
      console.error(`Error sending notification to user ${user.id}:`, error);
      results.push({ userId: user.id, success: false, error: (error as Error).message });
    }
  }

  return results;
}

// === NOTIFICATION PREFERENCES ===

// Get notification settings
app.get('/api/notifications/settings', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  let prefs = db
    .prepare('SELECT events, polls, announcements, reminders FROM notification_preferences WHERE user_id = ?')
    .get(req.user!.id) as NotificationPreferences | undefined;

  if (!prefs) {
    // Create default preferences
    db.prepare('INSERT INTO notification_preferences (user_id) VALUES (?)').run(req.user!.id);
    prefs = { events: 1, polls: 1, announcements: 1, reminders: 1 };
  }

  res.json(prefs);
});

// Update notification settings
app.put('/api/notifications/settings', authMiddleware, (req: AuthenticatedRequest, res: Response) => {
  const schema = z.object({
    events: z.boolean().optional(),
    polls: z.boolean().optional(),
    announcements: z.boolean().optional(),
    reminders: z.boolean().optional()
  });

  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.flatten() });
    return;
  }

  const { events, polls, announcements, reminders } = parsed.data as UpdateNotificationPreferencesInput;

  // Check if prefs exist
  const existing = db
    .prepare('SELECT 1 FROM notification_preferences WHERE user_id = ?')
    .get(req.user!.id) as unknown | undefined;

  if (existing) {
    const updates: string[] = [];
    const values: number[] = [];

    if (events !== undefined) {
      updates.push('events = ?');
      values.push(Number(events));
    }

    if (polls !== undefined) {
      updates.push('polls = ?');
      values.push(Number(polls));
    }

    if (announcements !== undefined) {
      updates.push('announcements = ?');
      values.push(Number(announcements));
    }

    if (reminders !== undefined) {
      updates.push('reminders = ?');
      values.push(Number(reminders));
    }

    if (updates.length > 0) {
      values.push(req.user!.id);
      db.prepare(`UPDATE notification_preferences SET ${updates.join(', ')} WHERE user_id = ?`).run(...values);
    }
  } else {
    db
      .prepare('INSERT INTO notification_preferences (user_id, events, polls, announcements, reminders) VALUES (?, ?, ?, ?, ?)')
      .run(
        req.user!.id,
        events !== undefined ? Number(events) : 1,
        polls !== undefined ? Number(polls) : 1,
        announcements !== undefined ? Number(announcements) : 1,
        reminders !== undefined ? Number(reminders) : 1
      );
  }

  const prefs = db
    .prepare('SELECT events, polls, announcements, reminders FROM notification_preferences WHERE user_id = ?')
    .get(req.user!.id) as NotificationPreferences;

  res.json(prefs);
});

// Test Telegram notification
app.post('/api/notifications/test', authMiddleware, async (req: AuthenticatedRequest, res: Response) => {
  const user = db
    .prepare('SELECT telegram_chat_id FROM users WHERE id = ?')
    .get(req.user!.id) as { telegram_chat_id: string } | undefined;

  if (!user?.telegram_chat_id) {
    return res
      .status(400)
      .json({ error: 'Telegram не привязан. Добавьте @bg_club_bot в контакты и нажмите "Начать"' });
  }

  const result = await telegram.sendTelegramMessage(
    user.telegram_chat_id,
    '✅ <b>Тестовое уведомление</b>\n\nНастройки Telegram уведомлений работают!'
  );

  if (result.ok) {
    res.json({ success: true, message: 'Тестовое сообщение отправлено' });
  } else {
    res.status(500).json({ error: result.description || 'Ошибка отправки' });
  }
});

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true });
});

// === ADMIN ROUTES ===

// Get all users (admin/moderator)
app.get('/api/admin/users', authMiddleware, requireRole(['admin', 'moderator']), (_req: Request, res: Response) => {
  const users = db.prepare('SELECT id, name, email, role FROM users ORDER BY id').all();
  res.json(users);
});

// Update user role (admin only)
app.put(
  '/api/admin/users/:id/role',
  authMiddleware,
  requireRole(['admin']),
  (req: AuthenticatedRequest, res: Response) => {
    const schema = z.object({
      role: z.enum(['admin', 'moderator', 'member'])
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.flatten() });
      return;
    }

    const id = Number(req.params.id);
    const { role } = parsed.data;

    // Cannot change own role
    if (id === req.user!.id) {
      res.status(400).json({ error: 'Cannot change your own role' });
      return;
    }

    const info = db.prepare('UPDATE users SET role = ? WHERE id = ?').run(role, id);
    if (info.changes === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const user = db
      .prepare('SELECT id, name, email, role FROM users WHERE id = ?')
      .get(id) as { id: number; name: string; email: string; role: string };

    res.json(user);
  }
);

// Delete user (admin only)
app.delete('/api/admin/users/:id', authMiddleware, requireRole(['admin']), (req: AuthenticatedRequest, res: Response) => {
  const id = Number(req.params.id);

  // Cannot delete yourself
  if (id === req.user!.id) {
    res.status(400).json({ error: 'Cannot delete yourself' });
    return;
  }

  const info = db.prepare('DELETE FROM users WHERE id = ?').run(id);
  if (info.changes === 0) {
    res.status(404).json({ error: 'User not found' });
    return;
  }

  res.json({ success: true });
});

// Get all announcements for admin (admin/moderator)
app.get(
  '/api/admin/announcements',
  authMiddleware,
  requireRole(['admin', 'moderator']),
  (_req: Request, res: Response) => {
    const items = db.prepare('SELECT id, title, content, created_at FROM announcements ORDER BY created_at DESC').all();
    res.json(items);
  }
);

// Delete any announcement (admin/moderator)
app.delete(
  '/api/admin/announcements/:id',
  authMiddleware,
  requireRole(['admin', 'moderator']),
  (req: Request, res: Response) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM announcements WHERE id = ?').run(id);
    res.json({ success: true });
  }
);

// Delete any event (admin/moderator)
app.delete(
  '/api/admin/events/:id',
  authMiddleware,
  requireRole(['admin', 'moderator']),
  (req: Request, res: Response) => {
    const id = Number(req.params.id);
    db.prepare('DELETE FROM event_registrations WHERE event_id = ?').run(id);
    db.prepare('DELETE FROM events WHERE id = ?').run(id);
    res.json({ success: true });
  }
);

// Close poll (admin/moderator)
app.post(
  '/api/admin/polls/:id/close',
  authMiddleware,
  requireRole(['admin', 'moderator']),
  (req: Request, res: Response) => {
    const id = Number(req.params.id);
    db.prepare('UPDATE polls SET is_active = 0 WHERE id = ?').run(id);
    res.json({ success: true });
  }
);

// === REGISTRATION MANAGEMENT ===

// Get pending registrations (admin/moderator)
app.get(
  '/api/admin/registrations',
  authMiddleware,
  requireRole(['admin', 'moderator']),
  (_req: Request, res: Response) => {
    const registrations = db
      .prepare('SELECT id, name, email, role, status, created_at FROM users WHERE status = ? ORDER BY created_at DESC')
      .all('pending');

    res.json(registrations);
  }
);

// Approve registration (admin/moderator)
app.post(
  '/api/admin/registrations/:id/approve',
  authMiddleware,
  requireRole(['admin', 'moderator']),
  (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const info = db.prepare('UPDATE users SET status = ? WHERE id = ?').run('active', id);

    if (info.changes === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const user = db
      .prepare('SELECT id, name, email, role, status FROM users WHERE id = ?')
      .get(id) as AuthUser;

    res.json({ user });
  }
);

// Reject registration (admin/moderator)
app.post(
  '/api/admin/registrations/:id/reject',
  authMiddleware,
  requireRole(['admin', 'moderator']),
  (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const info = db.prepare('UPDATE users SET status = ? WHERE id = ?').run('rejected', id);

    if (info.changes === 0) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const user = db
      .prepare('SELECT id, name, email, role, status FROM users WHERE id = ?')
      .get(id) as AuthUser;

    res.json({ user });
  }
);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
