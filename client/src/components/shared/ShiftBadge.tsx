import type { ShiftType } from '../../types';
import { SHIFT_CSS } from '../../types';

interface Props {
  shift: ShiftType;
  isManual?: boolean;
  safetyWarning?: boolean;
  isOnCall?: boolean;
  small?: boolean;
}

export default function ShiftBadge({ shift, isManual, safetyWarning, isOnCall, small }: Props) {
  const base = SHIFT_CSS[shift] || 'bg-gray-100 text-gray-600';
  const size = small ? 'text-xs px-1.5 py-0.5' : 'text-sm px-2 py-1';
  const border = safetyWarning
    ? 'border-2 border-red-500'
    : isManual
    ? 'border-2 border-amber-400'
    : 'border border-transparent';

  return (
    <span className={`inline-flex items-center gap-1 rounded font-medium ${base} ${size} ${border}`}>
      {isOnCall && <span title="כוונן">★</span>}
      {safetyWarning && <span title="אזהרת בטיחות" className="text-red-600">⚠</span>}
      {shift}
    </span>
  );
}
