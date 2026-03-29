import type { Employee, ShiftType } from '../types/index';
import { OFF_SHIFTS } from '../types/index';

/**
 * Returns true if an employee can work on a given date/day.
 * Checks hard constraints (blackout, specific dates).
 */
export function isEligible(
  employee: Employee,
  date: string,
  dayOfWeek: number,
  shift: ShiftType
): boolean {
  // Morning team: only assigned to 'בוקר' on Sun-Thu, and 'פגרה' on Fri-Sat
  // Eligibility here is for detectives only (morning team handled separately)
  if (employee.team === 'morning') return false;

  // Check hard blackout constraints
  for (const constraint of employee.constraints) {
    if (constraint.weight < 1) continue; // only hard constraints

    if (constraint.type === 'blackout') {
      if (constraint.specificDates?.includes(date)) return false;
      if (constraint.daysOfWeek?.includes(dayOfWeek)) return false;
    }
  }

  return true;
}

/**
 * Returns true if the employee is available for on-call duty on a given date.
 * Must not be on פגרה / ח"ש / אישי / מחלה.
 */
export function isOnCallEligible(
  employee: Employee,
  date: string,
  dayOfWeek: number,
  assignedShift: ShiftType | null
): boolean {
  if (employee.team === 'morning') return false;

  // Not available if on an off-day shift
  if (assignedShift && OFF_SHIFTS.includes(assignedShift)) return false;

  // Check hard blackout
  for (const constraint of employee.constraints) {
    if (constraint.weight < 1) continue;
    if (constraint.type === 'blackout') {
      if (constraint.specificDates?.includes(date)) return false;
      if (constraint.daysOfWeek?.includes(dayOfWeek)) return false;
    }
  }

  return true;
}

/**
 * Calculates a soft preference score modifier for a given employee/shift combo.
 * Returns a positive or negative delta.
 */
export function preferenceScore(
  employee: Employee,
  date: string,
  dayOfWeek: number,
  shift: ShiftType
): number {
  let delta = 0;
  for (const constraint of employee.constraints) {
    if (constraint.weight >= 1) continue; // hard constraints handled elsewhere

    if (constraint.type === 'preference') {
      const dayMatch = constraint.daysOfWeek?.includes(dayOfWeek) ?? false;
      const shiftMatch = constraint.preferredShift === shift;

      if (dayMatch && shiftMatch) delta += constraint.weight * 20;
      else if (dayMatch) delta -= constraint.weight * 10;
    }
  }
  return delta;
}
