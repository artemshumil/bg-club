// User types
export type UserRole = 'admin' | 'moderator' | 'member';
export type UserStatus = 'active' | 'pending' | 'rejected';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  bio?: string;
  phone?: string;
  city?: string;
  district?: string;
  telegram?: string;
  telegram_chat_id?: string;
  created_at?: string;
  notification_preferences?: NotificationPreferences;
}

export interface NotificationPreferences {
  events: number;
  polls: number;
  announcements: number;
  reminders: number;
}

export interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateProfile: (data: UpdateProfileData) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateNotificationSettings: (settings: UpdateNotificationSettingsData) => Promise<NotificationPreferences>;
  testNotification: () => Promise<{ success: boolean; message?: string }>;
}

export interface UpdateProfileData {
  name?: string;
  bio?: string;
  phone?: string | null;
  city?: string | null;
  district?: string | null;
  telegram?: string | null;
  telegram_chat_id?: string | null;
}

export interface UpdateNotificationSettingsData {
  events?: boolean;
  polls?: boolean;
  announcements?: boolean;
  reminders?: boolean;
}

// Announcement types
export interface Announcement {
  id: number;
  title: string;
  content: string;
  created_at: string;
}

// Event types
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

// Poll types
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

export interface PollResult {
  option_id: number;
  text: string;
  votes: number;
}

// Table types
export interface Table {
  id: number;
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

export interface TablesResponse {
  tables: Table[];
  reservations: Reservation[];
}

// Presence types
export interface PresenceRecord {
  user_id: number;
  name: string;
  checked_in_at: string;
}

// Theme types
export type ThemeMode = 'light' | 'dark';

export interface ThemeContextValue {
  mode: ThemeMode;
  theme: any;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
  isDark: boolean;
}

// API response types
export interface ApiErrorResponse {
  error: string | Record<string, unknown>;
  status?: UserStatus;
}

export interface SuccessResponse {
  success: boolean;
  message?: string;
}

// Axios types
export interface AxiosError {
  response?: {
    data?: ApiErrorResponse;
  };
}
