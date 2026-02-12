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
    options: Array<{
        id: number;
        text: string;
    }>;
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
export declare function sendTelegramMessage(chatId: string, text: string, options?: TelegramMessageOptions): Promise<TelegramResponse>;
/**
 * Send event notification
 */
export declare function sendEventNotification(chatId: string, event: Event, type?: 'new' | 'reminder' | 'full'): Promise<TelegramResponse>;
/**
 * Send poll notification
 */
export declare function sendPollNotification(chatId: string, poll: Poll): Promise<TelegramResponse>;
/**
 * Send announcement notification
 */
export declare function sendAnnouncementNotification(chatId: string, announcement: Announcement): Promise<TelegramResponse>;
/**
 * Send registration confirmation
 */
export declare function sendRegistrationNotification(chatId: string, event: Event, action?: 'registered' | 'unregistered'): Promise<TelegramResponse>;
/**
 * Get bot info (useful for verification)
 */
export declare function getBotInfo(): Promise<unknown | null>;
//# sourceMappingURL=telegram.d.ts.map