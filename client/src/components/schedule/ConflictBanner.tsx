import { useStore } from '../../store';

export default function ConflictBanner() {
  const { conflicts } = useStore();
  if (!conflicts.length) return null;

  const errors = conflicts.filter(c => c.severity === 'error');
  const warnings = conflicts.filter(c => c.severity === 'warning');

  return (
    <div className="mb-4 rounded-xl border overflow-hidden shadow-sm">
      {errors.length > 0 && (
        <div className="bg-red-50 border-b border-red-200 p-3">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-red-600 text-lg">🚨</span>
            <span className="font-bold text-red-700">{errors.length} שגיאות קריטיות</span>
          </div>
          <ul className="space-y-1">
            {errors.map(c => (
              <li key={c.id} className="text-sm text-red-700 flex gap-2">
                <span>•</span>
                <span>{c.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {warnings.length > 0 && (
        <div className="bg-amber-50 p-3">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-amber-600 text-lg">⚠️</span>
            <span className="font-bold text-amber-700">{warnings.length} אזהרות</span>
          </div>
          <ul className="space-y-1">
            {warnings.map(c => (
              <li key={c.id} className="text-sm text-amber-700 flex gap-2">
                <span>•</span>
                <span>{c.message}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
