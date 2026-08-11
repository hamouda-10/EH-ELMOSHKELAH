export type Role = 'user' | 'model';

export interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  timestamp: number;
  type?: 'question' | 'result';
  inputType?: 'yes_no' | 'multiple_choice' | 'numeric' | 'text' | 'none';
  options?: string[];
  confidence?: 'high' | 'medium' | 'low';
  likelyCause?: string;
  possibleCauses?: string[];
  steps?: string[];
  warnings?: string[];
  professionalHelp?: boolean;
}

export interface HistorySession {
  id: string;
  title: string;
  date: number;
  category: string;
  messages: ChatMessage[];
  isFavorite: boolean;
}

export type Theme = 'dark' | 'light' | 'system';
export type Language = 'ar' | 'en';
