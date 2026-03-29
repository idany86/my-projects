import type { ShiftType } from '../types/index';
import { OFF_SHIFTS } from '../types/index';

/**
 * LEVEL 2 – Hard Safety Checks
 * Returns a violation message or null if OK.
 */
export function checkHardSafety(
  newShift: ShiftType,
  prevShift: ShiftType | null,
  nextShift: ShiftType | null,
  consecutiveNights: number
): string | null {
  // No בוקר after לילה
  if (newShift === 'בוקר' && prevShift === 'לילה') {
    return 'לא ניתן לשבץ בוקר אחרי לילה';
  }

  // Max 2 consecutive nights
  if (newShift === 'לילה' && consecutiveNights >= 2) {
    return 'מקסימום 2 לילות ברצף';
  }

  // No לילה before ח"ש
  if (newShift === 'לילה' && nextShift === 'ח"ש') {
    return 'לא ניתן לשבץ לילה לפני ח"ש';
  }

  return null;
}

/**
 * LEVEL 3 – Sequence Protection
 * Returns true if the sequence is dangerous.
 */
export function isDangerousSequence(shifts: (ShiftType | null)[]): boolean {
  const s = shifts.map(s => s ?? '');

  // בוקר → צהריים → לילה
  for (let i = 0; i < s.length - 2; i++) {
    if (s[i] === 'בוקר' && s[i + 1] === 'צהריים' && s[i + 2] === 'לילה') return true;
    // לילה → צהריים → לילה
    if (s[i] === 'לילה' && s[i + 1] === 'צהריים' && s[i + 2] === 'לילה') return true;
  }
  return false;
}

/**
 * Returns recommended shift after לילה (Level 3 preference).
 * מתואמת is preferred over other shifts after לילה.
 */
export function getPreferredAfterNight(candidates: ShiftType[]): ShiftType | null {
  if (candidates.includes('מתואמת')) return 'מתואמת';
  if (candidates.includes('פגרה')) return 'פגרה';
  return null;
}

/**
 * LEVEL 4 – Weekly Quota check
 * Returns true if adding this work shift would exceed 5 work days.
 */
export function wouldExceedWorkQuota(currentWorkDays: number, newShift: ShiftType): boolean {
  const isWork = !OFF_SHIFTS.includes(newShift);
  return isWork && currentWorkDays >= 5;
}

/**
 * Count consecutive nights looking backward from dayIndex.
 */
export function countConsecutiveNights(
  weekShifts: (ShiftType | null)[],
  upToIndex: number
): number {
  let count = 0;
  for (let i = upToIndex - 1; i >= 0; i--) {
    if (weekShifts[i] === 'לילה') count++;
    else break;
  }
  return count;
}
