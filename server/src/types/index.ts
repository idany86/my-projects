// ============================
// Core Domain Types
// ============================

export type TeamType = 'detectives' | 'morning';

export type ShiftType =
  | 'בוקר'
  | 'צהריים'
  | 'לילה'
  | 'מתואמת'
  | 'קורס'
  | 'תגבור'
  | 'מפקדה'
  | 'אבטחת סוכן'
  | 'פגרה'
  | 'ח"ש'
  | 'אישי'
  | 'מחלה';

export const WORK_SHIFTS: ShiftType[] = ['בוקר', 'צהריים', 'לילה', 'מתואמת', 'קורס', 'תגבור', 'מפקדה', 'אבטחת סוכן'];
export const OFF_SHIFTS: ShiftType[] = ['פגרה', 'ח"ש', 'אישי', 'מחלה'];

export const SHIFT_WEIGHTS: Record<string, number> = {
  'לילה': 1.5,
  'צהריים': 1.0,
  'מתואמת': 0.7,
  'כוננות': 0.5,
  'בוקר': 0.3,
  'תגבור': 1.0,
  'מפקדה': 0.8,
  'אבטחת סוכן': 1.2,
  'קורס': 0.5,
  'פגרה': 0,
  'ח"ש': 0,
  'אישי': 0,
  'מחלה': 0,
};

// ============================
// Employee
// ============================

export interface EmployeeConstraint {
  id: string;
  employeeId: string;
  type: 'blackout' | 'preference' | 'max_days_week' | 'max_consecutive_days';
  daysOfWeek?: number[]; // 0=Sun...6=Sat
  specificDates?: string[]; // ISO date strings
  maxDays?: number;
  maxConsecutive?: number;
  preferredShift?: ShiftType;
  weight: number; // 1=hard, 0..1=soft
}

export interface Employee {
  id: string;
  name: string;
  team: TeamType;
  active: boolean;
  constraints: EmployeeConstraint[];
  displayOrder: number; // detectives first, morning second
}

// ============================
// Shift Requirements (Block 3)
// ============================

export interface ShiftRequirements {
  id: string;
  weekStart: string;
  minBokker: number;
  minTzohorayim: number;
  minLayla: number;
  minMituemes: number;
  // Per-day notes and "other" fields
  dayNotes: Record<string, string>; // dayIndex (0-6) -> note text
  dayOther: Record<string, string>; // dayIndex (0-6) -> other text
}

// ============================
// Schedule
// ============================

export interface DayAssignment {
  employeeId: string;
  shift: ShiftType;
  isManual: boolean;
  safetyWarning: boolean;
  isOnCall: boolean; // כוונן
}

export interface DaySchedule {
  date: string; // ISO date
  dayOfWeek: number; // 0=Sun...6=Sat
  assignments: DayAssignment[];
  onCallEmployeeIds: string[]; // exactly 2
  notes: string;
  other: string;
}

export interface Schedule {
  id: string;
  weekStart: string; // ISO date of Sunday
  weekEnd: string;   // ISO date of Saturday
  days: DaySchedule[];
  conflicts: ConflictFlag[];
  status: 'draft' | 'published';
  generatedAt: string | null;
}

// ============================
// Conflicts
// ============================

export type ConflictType =
  | 'morning_after_night'
  | 'too_many_nights'
  | 'night_before_vacation'
  | 'dangerous_sequence'
  | 'weekly_quota_exceeded'
  | 'weekend_no_compensation'
  | 'understaffed'
  | 'double_book'
  | 'on_call_invalid';

export interface ConflictFlag {
  id: string;
  severity: 'error' | 'warning';
  type: ConflictType;
  affectedEmployeeIds: string[];
  affectedDates: string[];
  message: string;
}

// ============================
// API Types
// ============================

export interface GenerateScheduleRequest {
  weekStart: string; // ISO date of Sunday
  requirements: {
    minBokker: number;
    minTzohorayim: number;
    minLayla: number;
    minMituemes: number;
    dayNotes: Record<string, string>;
    dayOther: Record<string, string>;
  };
  employeeRequests?: EmployeeRequest[];
}

export interface EmployeeRequest {
  employeeId: string;
  requestType: 'day_off' | 'preferred_shift' | 'blackout';
  date?: string;
  dayOfWeek?: number;
  shift?: ShiftType;
}

export interface GenerateScheduleResponse {
  schedule: Schedule;
  conflicts: ConflictFlag[];
  fairnessReport: FairnessReport;
}

export interface FairnessReport {
  employeeScores: Record<string, number>;
  weeklyWorkDays: Record<string, number>;
  onCallCount: Record<string, number>;
  nightCount: Record<string, number>;
}
