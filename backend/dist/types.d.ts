export type UserRole = 'admin' | 'moderator' | 'member';
export type UserStatus = 'active' | 'pending' | 'rejected';
export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    bio?: string | null;
    phone?: string | null;
    city?: string | null;
    district?: string | null;
    telegram?: string | null;
    telegram_chat_id?: string | null;
    created_at?: string;
}
export interface UserWithPassword extends User {
    password_hash: string;
}
export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
}
export interface RegisterInput {
    name: string;
    email: string;
    password: string;
    adminCode?: string;
}
export interface LoginInput {
    email: string;
    password: string;
}
export interface UpdateProfileInput {
    name?: string;
    bio?: string;
    phone?: string | null;
    city?: string | null;
    district?: string | null;
    telegram?: string | null;
    telegram_chat_id?: string | null;
}
export interface ChangePasswordInput {
    currentPassword: string;
    newPassword: string;
}
export interface AuthResponse {
    user: AuthUser;
    token: string;
}
export interface JwtPayload {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    status: UserStatus;
    iat?: number;
    exp?: number;
}
export interface Announcement {
    id: number;
    title: string;
    content: string;
    created_at: string;
}
export interface CreateAnnouncementInput {
    title: string;
    content: string;
}
export interface Event {
    id: number;
    title: string;
    description: string;
    date: string;
    max_attendees: number | null;
}
export interface EventWithRegistrations extends Event {
    registered_count: number;
}
export interface CreateEventInput {
    title: string;
    description?: string;
    date: string;
    max_attendees?: number;
}
export interface EventAttendee {
    id: number;
    name: string;
    email: string;
}
export interface Poll {
    id: number;
    question: string;
    is_active: number;
    created_at: string;
    options?: PollOption[];
}
export interface PollOption {
    id: number;
    poll_id: number;
    text: string;
}
export interface PollWithOptions extends Poll {
    options: PollOption[];
}
export interface CreatePollInput {
    question: string;
    options: string[];
}
export interface VoteInput {
    optionId: number;
}
export interface PollResult {
    option_id: number;
    text: string;
    votes: number;
}
export interface Table {
    id: number;
    name: string;
    capacity: number;
}
export interface CreateTableInput {
    name: string;
    capacity: number;
}
export interface Reservation {
    id: number;
    table_id: number;
    user_id: number;
    start_time: string;
    end_time: string;
}
export interface CreateReservationInput {
    start_time: string;
    end_time: string;
}
export interface TablesResponse {
    tables: Table[];
    reservations: Reservation[];
}
export interface PresenceRecord {
    user_id: number;
    name: string;
    checked_in_at: string;
}
export interface NotificationPreferences {
    events: number;
    polls: number;
    announcements: number;
    reminders: number;
}
export interface UpdateNotificationPreferencesInput {
    events?: boolean;
    polls?: boolean;
    announcements?: boolean;
    reminders?: boolean;
}
export interface UserWithNotificationPrefs {
    id: number;
    telegram_chat_id: string;
    name: string;
    events: number;
    polls: number;
    announcements: number;
}
export interface ApiError {
    error: string | Record<string, unknown>;
    status?: UserStatus;
}
export interface SuccessResponse {
    success: boolean;
    message?: string;
}
declare module 'express' {
    interface Request {
        user?: AuthUser;
    }
}
//# sourceMappingURL=types.d.ts.map