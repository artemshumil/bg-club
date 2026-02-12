// Telegram Bot Service for sending notifications
// Note: dotenv is already configured in sqlite.ts with correct path

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;

export interface TelegramMessageOptions {
  parse_mode?: string;
  disable_web_page_preview?: boolean;
  reply_markup?: unknown;
}

export interface TelegramResponse {
  ok: boolean;
  error?: string;
  description?: string;
  result?: unknown;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  date: string;
  max_attendees: number | null;
}

export interface Poll {
  id: number;
  question: string;
  options: Array<{ id: number; text: string }>;
}

export interface Announcement {
  id: number;
  title: string;
  content: string;
  created_at: string;
}

/**
 * Send message to Telegram chat
 */
export async function sendTelegramMessage(
  chatId: string,
  text: string,
  options: TelegramMessageOptions = {}
): Promise<TelegramResponse> {
  if (!TELEGRAM_BOT_TOKEN) {
    console.error('TELEGRAM_BOT_TOKEN not set');
    return { ok: false, error: 'Bot token not configured' };
  }

  if (!chatId) {
    return { ok: false, error: 'Chat ID not provided' };
  }

  try {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`;

    const body = {
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      ...options,
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });

    const data = await response.json() as TelegramResponse;

    if (!data.ok) {
      console.error('Telegram API error:', data.description);
    }

    return data;
  } catch (error) {
    console.error('Error sending Telegram message:', error);
    return { ok: false, error: (error as Error).message };
  }
}

/**
 * Send event notification
 */
export async function sendEventNotification(
  chatId: string,
  event: Event,
  type: 'new' | 'reminder' | 'full' = 'new'
): Promise<TelegramResponse> {
  const messages = {
    new: `🎉 <b>Новое событие!</b>

<strong>${event.title}</strong>

${event.description || ''}

📅 ${event.date}

${event.max_attendees ? `👥 Максимум участников: ${event.max_attendees}` : ''}

Зарегистрируйтесь на сайте, чтобы участвовать!`,
    reminder: `⏰ <b>Напоминание о событии!</b>

<strong>${event.title}</strong>

📅 ${event.date}

Событие скоро начнется! Не забудьте принять участие.`,
    full: `⚠️ <b>Событие полностью заполнено!</b>

<strong>${event.title}</strong>

Все места заняты. Вы можете добавиться в лист ожидания.`,
  };

  return sendTelegramMessage(chatId, messages[type] || messages.new);
}

/**
 * Send poll notification
 */
export async function sendPollNotification(chatId: string, poll: Poll): Promise<TelegramResponse> {
  const message = `📊 <b>Новое голосование!</b>

${poll.question}

Проголосуйте на сайте!`;

  return sendTelegramMessage(chatId, message);
}

/**
 * Send announcement notification
 */
export async function sendAnnouncementNotification(
  chatId: string,
  announcement: Announcement
): Promise<TelegramResponse> {
  const message = `📢 <b>${announcement.title}</b>

${announcement.content}

📅 ${new Date(announcement.created_at).toLocaleDateString('ru-RU')}`;

  return sendTelegramMessage(chatId, message);
}

/**
 * Send registration confirmation
 */
export async function sendRegistrationNotification(
  chatId: string,
  event: Event,
  action: 'registered' | 'unregistered' = 'registered'
): Promise<TelegramResponse> {
  const messages = {
    registered: `✅ <b>Вы зарегистрированы!</b>

Вы записались на событие:
<strong>${event.title}</strong>

📅 ${event.date}

Ждём вас!`,
    unregistered: `❌ <b>Регистрация отменена</b>

Вы отменили участие в событии:
<strong>${event.title}</strong>

Жаль, что не придёте!`,
  };

  return sendTelegramMessage(chatId, messages[action] || messages.registered);
}

/**
 * Get bot info (useful for verification)
 */
export async function getBotInfo(): Promise<unknown | null> {
  if (!TELEGRAM_BOT_TOKEN) {
    return null;
  }

  try {
    const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getMe`;
    const response = await fetch(url);
    const data = await response.json() as TelegramResponse;
    return data.ok ? data.result : null;
  } catch (error) {
    console.error('Error getting bot info:', error);
    return null;
  }
}
