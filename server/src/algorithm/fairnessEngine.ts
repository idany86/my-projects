import type { Employee, ShiftType, FairnessReport } from '../types/index';
import { SHIFT_WEIGHTS, OFF_SHIFTS } from '../types/index';

export interface EmployeeState {
  employee: Employee;
  weekShifts: (ShiftType | null)[]; // index 0-6, day of week (Sun=0)
  workDays: number;
  onCallCount: number;
  nightCount: number;
  weightedLoad: number;
}

/**
 * Initialize state for all detective employees.
 */
export function initEmployeeStates(employees: Employee[]): EmployeeState[] {
  return employees
    .filter(e => e.team === 'detectives' && e.active)
    .map(e => ({
      employee: e,
      weekShifts: Array(7).fill(null),
      workDays: 0,
      onCallCount: 0,
      nightCount: 0,
      weightedLoad: 0,
    }));
}

/**
 * LEVEL 7 – Fairness Score
 * Lower score = higher priority to assign more work (to balance load).
 * Score = weightedLoad + onCallCount * 0.5 + fatigue - |5 - workDays| * 2
 */
export function fairnessScore(state: EmployeeState): number {
  const fatigue = state.nightCount * 0.5;
  const quotaDeviation = Math.abs(5 - state.workDays) * 2;
  return state.weightedLoad + state.onCallCount * 0.5 + fatigue - quotaDeviation;
}

/**
 * Sort employees by priority for next assignment.
 * Lower fairness score = should get next assignment.
 * Tie break: fewest shifts → most recent free day → random seed.
 */
export function sortByPriority(states: EmployeeState[], seed: number): EmployeeState[] {
  return [...states].sort((a, b) => {
    const scoreA = fairnessScore(a);
    const scoreB = fairnessScore(b);
    if (Math.abs(scoreA - scoreB) > 0.01) return scoreA - scoreB;

    // Tie break 1: fewest work days
    if (a.workDays !== b.workDays) return a.workDays - b.workDays;

    // Tie break 2: most consecutive free days recently
    const freeA = recentFreeDays(a.weekShifts);
    const freeB = recentFreeDays(b.weekShifts);
    if (freeA !== freeB) return freeB - freeA;

    // Tie break 3: random seed
    return (a.employee.id.charCodeAt(0) + seed) % 2 === 0 ? -1 : 1;
  });
}

function recentFreeDays(shifts: (ShiftType | null)[]): number {
  let count = 0;
  for (let i = shifts.length - 1; i >= 0; i--) {
    if (shifts[i] === null || OFF_SHIFTS.includes(shifts[i]!)) count++;
    else break;
  }
  return count;
}

/**
 * Update state after assigning a shift.
 */
export function applyAssignment(state: EmployeeState, dayIndex: number, shift: ShiftType) {
  state.weekShifts[dayIndex] = shift;
  if (!OFF_SHIFTS.includes(shift)) {
    state.workDays++;
    state.weightedLoad += SHIFT_WEIGHTS[shift] ?? 1.0;
  }
  if (shift === 'לילה') state.nightCount++;
}

/**
 * Generate fairness report for response.
 */
export function buildFairnessReport(states: EmployeeState[]): FairnessReport {
  const employeeScores: Record<string, number> = {};
  const weeklyWorkDays: Record<string, number> = {};
  const onCallCount: Record<string, number> = {};
  const nightCount: Record<string, number> = {};

  for (const s of states) {
    const id = s.employee.id;
    employeeScores[id] = fairnessScore(s);
    weeklyWorkDays[id] = s.workDays;
    onCallCount[id] = s.onCallCount;
    nightCount[id] = s.nightCount;
  }

  return { employeeScores, weeklyWorkDays, onCallCount, nightCount };
}
