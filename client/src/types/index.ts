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

export const ALL_SHIFTS: ShiftType[] = [
  'בוקר', 'צהריים', 'לילה', 'מתואמת',
  'קורס', 'תגבור', 'מפקדה', 'אבטחת סוכן',
  'פגרה', 'ח"ש', 'אישי', 'מחלה',
];

export const WORK_SHIFTS: ShiftType[] = [
  'בוקר', 'צהריים', 'לילה', 'מתואמת',
  'קורס', 'תגבור', 'מפקדה', 'אבטחת סוכן',
];

export const OFF_SHIFTS: ShiftType[] = ['פגרה', 'ח"ש', 'אישי', 'מחלה'];

export const SHIFT_LABELS: Record<ShiftType, string> = {
  'בוקר': 'בוקר',
  'צהריים': 'צהריים',
  'לילה': 'לילה',
  'מתואמת': 'מתואמת',
  'קורס': 'קורס',
  'תגבור': 'תגבור',
  'מפקדה': 'מפקדה',
  'אבטחת סוכן': 'אבטחת סוכן',
  'פגרה': 'פגרה',
  'ח"ש': 'ח"ש',
  'אישי': 'אישי',
  'מחלה': 'מחלה',
};

export const SHIFT_CSS: Record<ShiftType, string> = {
  'בוקר': 'shift-bokker',
  'צהריים': 'shift-tzohorayim',
  'לילה': 'shift-layla',
  'מתואמת': 'shift-mituemes',
  'קורס': 'shift-koors',
  'תגבור': 'shift-tagbur',
  'מפקדה': 'shift-mifkada',
  'אבטחת סוכן': 'shift-sikhun',
  'פגרה': 'shift-pagra',
  'ח"ש': 'shift-khsh',
  'אישי': 'shift-ishi',
  'מחלה': 'shift-makhala',
};

export const DAYS_HE = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export interface EmployeeConstraint {
  id: string;
  employeeId: string;
  type: 'blackout' | 'preference' | 'max_days_week' | 'max_consecutive_days';
  daysOfWeek?: number[];
  specificDates?: string[];
  maxDays?: number;
  maxConsecutive?: number;
  preferredShift?: ShiftType;
  weight: number;
}

export interface Employee {
  id: string;
  name: string;
  team: TeamType;
  active: boolean;
  displayOrder: number;
  constraints: EmployeeConstraint[];
}

export interface DayAssignment {
  employeeId: string;
  shift: ShiftType;
  isManual: boolean;
  safetyWarning: boolean;
  isOnCall: boolean;
}

export interface DaySchedule {
  date: string;
  dayOfWeek: number;
  assignments: DayAssignment[];
  onCallEmployeeIds: string[];
  notes: string;
  other: string;
}

export interface ConflictFlag {
  id: string;
  severity: 'error' | 'warning';
  type: string;
  affectedEmployeeIds: string[];
  affectedDates: string[];
  message: string;
}

export interface Schedule {
  id: string;
  weekStart: string;
  weekEnd: string;
  days: DaySchedule[];
  conflicts: ConflictFlag[];
  status: 'draft' | 'published';
  generatedAt: string | null;
}

export interface ShiftRequirements {
  minBokker: number;
  minTzohorayim: number;
  minLayla: number;
  minMituemes: number;
  dayNotes: Record<string, string>;
  dayOther: Record<string, string>;
}

export interface FairnessReport {
  employeeScores: Record<string, number>;
  weeklyWorkDays: Record<string, number>;
  onCallCount: Record<string, number>;
  nightCount: Record<string, number>;
}
