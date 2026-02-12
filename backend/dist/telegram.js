// Telegram Bot Service for sending notifications
// Note: dotenv is already configured in sqlite.ts with correct path
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
/**
 * Send message to Telegram chat
 */
export async function sendTelegramMessage(chatId, text, options = {}) {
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
        const data = await response.json();
        if (!data.ok) {
            console.error('Telegram API error:', data.description);
        }
        return data;
    }
    catch (error) {
        console.error('Error sending Telegram message:', error);
        return { ok: false, error: error.message };
    }
}
/**
 * Send event notification
 */
export async function sendEventNotification(chatId, event, type = 'new') {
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
export async function sendPollNotification(chatId, poll) {
    const message = `📊 <b>Новое голосование!</b>

${poll.question}

Проголосуйте на сайте!`;
    return sendTelegramMessage(chatId, message);
}
/**
 * Send announcement notification
 */
export async function sendAnnouncementNotification(chatId, announcement) {
    const message = `📢 <b>${announcement.title}</b>

${announcement.content}

📅 ${new Date(announcement.created_at).toLocaleDateString('ru-RU')}`;
    return sendTelegramMessage(chatId, message);
}
/**
 * Send registration confirmation
 */
export async function sendRegistrationNotification(chatId, event, action = 'registered') {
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
export async function getBotInfo() {
    if (!TELEGRAM_BOT_TOKEN) {
        return null;
    }
    try {
        const url = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/getMe`;
        const response = await fetch(url);
        const data = await response.json();
        return data.ok ? data.result : null;
    }
    catch (error) {
        console.error('Error getting bot info:', error);
        return null;
    }
}
//# sourceMappingURL=telegram.js.map