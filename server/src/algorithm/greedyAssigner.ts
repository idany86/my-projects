import { v4 as uuidv4 } from 'uuid';
import type {
  Employee,
  ShiftType,
  DaySchedule,
  DayAssignment,
  ConflictFlag,
  GenerateScheduleRequest,
} from '../types/index';
import { OFF_SHIFTS, WORK_SHIFTS } from '../types/index';
import { isEligible, isOnCallEligible, preferenceScore } from './eligibilityFilter';
import {
  checkHardSafety,
  isDangerousSequence,
  wouldExceedWorkQuota,
  countConsecutiveNights,
} from './constraintChecker';
import {
  initEmployeeStates,
  sortByPriority,
  applyAssignment,
  buildFairnessReport,
  type EmployeeState,
} from './fairnessEngine';

const DAYS_HE = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

/**
 * Get ISO date string for a day in the week.
 */
function getDateForDay(weekStart: string, dayOffset: number): string {
  const d = new Date(weekStart);
  d.setDate(d.getDate() + dayOffset);
  return d.toISOString().split('T')[0];
}

/**
 * Main scheduling algorithm.
 */
export function generateSchedule(
  employees: Employee[],
  request: GenerateScheduleRequest
) {
  const { weekStart, requirements } = request;
  const weekEnd = getDateForDay(weekStart, 6);
  const conflicts: ConflictFlag[] = [];
  const seed = Date.now() % 1000;

  // Init detective states
  const states = initEmployeeStates(employees);
  const stateMap: Map<string, EmployeeState> = new Map(states.map(s => [s.employee.id, s]));

  // Morning team members
  const morningTeam = employees.filter(e => e.team === 'morning' && e.active);

  const days: DaySchedule[] = [];

  // ============================
  // Phase 1: Generate each day
  // ============================
  for (let dayIdx = 0; dayIdx < 7; dayIdx++) {
    const date = getDateForDay(weekStart, dayIdx);
    const dayOfWeek = dayIdx; // 0=Sun...6=Sat
    const isWeekend = dayOfWeek === 5 || dayOfWeek === 6; // Fri=5, Sat=6

    const assignments: DayAssignment[] = [];

    // ----- Morning Team: fixed assignment -----
    for (const emp of morningTeam) {
      const shift: ShiftType = isWeekend ? 'פגרה' : 'בוקר';
      assignments.push({
        employeeId: emp.id,
        shift,
        isManual: false,
        safetyWarning: false,
        isOnCall: false,
      });
    }

    // ----- Detectives: dynamic assignment -----

    // Weekend default: פגרה unless quota forces otherwise
    if (isWeekend) {
      // Detectives get פגרה by default on weekends
      for (const state of states) {
        const currentWorkDays = state.workDays;
        // If already has 5 work days – assign פגרה
        // If has fewer than 5 and we are at the last days – might need to assign work
        // For now default to פגרה on weekends (can be overridden)
        applyAssignment(state, dayIdx, 'פגרה');
        assignments.push({
          employeeId: state.employee.id,
          shift: 'פגרה',
          isManual: false,
          safetyWarning: false,
          isOnCall: false,
        });
      }
    } else {
      // Weekday: distribute shifts among detectives
      // Determine how many of each shift type we need
      const shiftNeeds: { shift: ShiftType; count: number }[] = [
        { shift: 'בוקר', count: requirements.minBokker },
        { shift: 'צהריים', count: requirements.minTzohorayim },
        { shift: 'לילה', count: requirements.minLayla },
        { shift: 'מתואמת', count: requirements.minMituemes },
      ];

      // Sort detectives by fairness priority (lowest score first = most deserving)
      const prioritized = sortByPriority(states, seed + dayIdx);

      // Track which employees have been assigned today
      const assignedToday = new Set<string>();

      for (const { shift, count } of shiftNeeds) {
        let assigned = 0;
        for (const state of prioritized) {
          if (assigned >= count) break;
          if (assignedToday.has(state.employee.id)) continue;

          const emp = state.employee;
          const prevShift = dayIdx > 0 ? state.weekShifts[dayIdx - 1] : null;
          const consecutiveNights = countConsecutiveNights(state.weekShifts, dayIdx);

          // Level 2: Hard safety check
          const violation = checkHardSafety(shift, prevShift, null, consecutiveNights);
          if (violation) {
            // Try to note this but don't assign
            continue;
          }

          // Level 1: Eligibility (blackout, etc.)
          if (!isEligible(emp, date, dayOfWeek, shift)) continue;

          // Level 4: Weekly quota
          if (wouldExceedWorkQuota(state.workDays, shift)) continue;

          // Level 3: Check for dangerous sequence
          const upcomingShifts = [...state.weekShifts.slice(0, dayIdx), shift, state.weekShifts[dayIdx + 1]];
          // (simplified check – full sequence validated in conflict detector)

          applyAssignment(state, dayIdx, shift);
          assignedToday.add(emp.id);
          assigned++;

          assignments.push({
            employeeId: emp.id,
            shift,
            isManual: false,
            safetyWarning: false,
            isOnCall: false,
          });
        }

        if (assigned < count) {
          conflicts.push({
            id: uuidv4(),
            severity: 'error',
            type: 'understaffed',
            affectedEmployeeIds: [],
            affectedDates: [date],
            message: `ביום ${DAYS_HE[dayOfWeek]} יש מחסור ב${shift}: נדרש ${count}, שובץ ${assigned}`,
          });
        }
      }

      // Remaining detectives get פגרה or their preference
      for (const state of states) {
        if (assignedToday.has(state.employee.id)) continue;
        // Assign פגרה (they are a rest day, workDays already at 5 or no more shifts needed)
        applyAssignment(state, dayIdx, 'פגרה');
        assignments.push({
          employeeId: state.employee.id,
          shift: 'פגרה',
          isManual: false,
          safetyWarning: false,
          isOnCall: false,
        });
      }
    }

    // ----- On-Call: 2 detectives per day (Level 7.5) -----
    const onCallIds = assignOnCall(states, stateMap, assignments, date, dayOfWeek, conflicts);

    days.push({
      date,
      dayOfWeek,
      assignments,
      onCallEmployeeIds: onCallIds,
      notes: requirements.dayNotes?.[String(dayIdx)] || '',
      other: requirements.dayOther?.[String(dayIdx)] || '',
    });
  }

  // ============================
  // Phase 2: Weekend Compensation (Level 5)
  // ============================
  // (For future: track if someone worked weekend and mark a mid-week day as compensation פגרה)

  // ============================
  // Phase 3: Post-pass conflict detection
  // ============================
  detectConflicts(states, days, conflicts);

  const schedule = {
    id: uuidv4(),
    weekStart,
    weekEnd,
    days,
    conflicts,
    status: 'draft' as const,
    generatedAt: new Date().toISOString(),
  };

  return {
    schedule,
    conflicts,
    fairnessReport: buildFairnessReport(states),
  };
}

/**
 * Assign 2 on-call detectives for the day.
 */
function assignOnCall(
  states: EmployeeState[],
  stateMap: Map<string, EmployeeState>,
  assignments: DayAssignment[],
  date: string,
  dayOfWeek: number,
  conflicts: ConflictFlag[]
): string[] {
  const seed = date.charCodeAt(date.length - 1);

  // Find assigned shift for each detective today
  const getShiftForEmployee = (empId: string): ShiftType | null => {
    const a = assignments.find(a => a.employeeId === empId);
    return a ? a.shift : null;
  };

  const eligible = states
    .filter(s => {
      const shift = getShiftForEmployee(s.employee.id);
      return isOnCallEligible(s.employee, date, dayOfWeek, shift);
    })
    .sort((a, b) => {
      // Prefer those with fewer on-call assignments
      if (a.onCallCount !== b.onCallCount) return a.onCallCount - b.onCallCount;
      return (a.employee.id.charCodeAt(0) + seed) % 2 === 0 ? -1 : 1;
    });

  const selected = eligible.slice(0, 2);

  if (selected.length < 2) {
    conflicts.push({
      id: uuidv4(),
      severity: 'warning',
      type: 'on_call_invalid',
      affectedEmployeeIds: selected.map(s => s.employee.id),
      affectedDates: [date],
      message: `לא ניתן לשבץ 2 כוננים ב-${DAYS_HE[dayOfWeek]} – נמצאו רק ${selected.length}`,
    });
  }

  for (const s of selected) {
    s.onCallCount++;
    // Mark on-call in the day's assignments
    const a = assignments.find(a => a.employeeId === s.employee.id);
    if (a) a.isOnCall = true;
  }

  return selected.map(s => s.employee.id);
}

/**
 * Post-pass conflict detection.
 */
function detectConflicts(
  states: EmployeeState[],
  days: DaySchedule[],
  conflicts: ConflictFlag[]
) {
  for (const state of states) {
    const { employee, weekShifts, workDays } = state;

    // Level 4: Weekly quota deviation
    if (workDays > 5) {
      conflicts.push({
        id: uuidv4(),
        severity: 'warning',
        type: 'weekly_quota_exceeded',
        affectedEmployeeIds: [employee.id],
        affectedDates: [],
        message: `${employee.name} שובץ ל-${workDays} ימי עבודה (מכסה: 5)`,
      });
    }

    // Level 2: No בוקר after לילה
    for (let i = 1; i < 7; i++) {
      if (weekShifts[i] === 'בוקר' && weekShifts[i - 1] === 'לילה') {
        conflicts.push({
          id: uuidv4(),
          severity: 'error',
          type: 'morning_after_night',
          affectedEmployeeIds: [employee.id],
          affectedDates: [days[i].date],
          message: `${employee.name}: בוקר אחרי לילה ביום ${DAYS_HE[i]}`,
        });
      }
    }

    // Level 2: Max 2 consecutive nights
    let consecutiveNights = 0;
    for (let i = 0; i < 7; i++) {
      if (weekShifts[i] === 'לילה') {
        consecutiveNights++;
        if (consecutiveNights > 2) {
          conflicts.push({
            id: uuidv4(),
            severity: 'error',
            type: 'too_many_nights',
            affectedEmployeeIds: [employee.id],
            affectedDates: [days[i].date],
            message: `${employee.name}: יותר מ-2 לילות ברצף`,
          });
          break;
        }
      } else {
        consecutiveNights = 0;
      }
    }

    // Level 3: Dangerous sequences
    if (isDangerousSequence(weekShifts)) {
      conflicts.push({
        id: uuidv4(),
        severity: 'warning',
        type: 'dangerous_sequence',
        affectedEmployeeIds: [employee.id],
        affectedDates: [],
        message: `${employee.name}: רצף משמרות מסוכן (בוקר→צהריים→לילה או לילה→צהריים→לילה)`,
      });
    }
  }
}
