export interface Event {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD format
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  category: string;
  reminder: boolean;
  reminderMinutes?: number; // Thời gian nhắc nhở trước bao nhiêu phút
  isImportant: boolean;
  notes?: string;
}

export type WorkloadLevel = 'low' | 'medium' | 'high' | 'overload';

export interface DayWorkload {
  date: string;
  level: WorkloadLevel;
  totalHours: number;
  eventCount: number;
}

export interface TimeSuggestion {
  startTime: string;
  endTime: string;
  score: number; // 0-100, càng cao càng tốt
  priority: 'excellent' | 'good' | 'acceptable' | 'poor';
  reason: string;
  warnings?: string[];
}