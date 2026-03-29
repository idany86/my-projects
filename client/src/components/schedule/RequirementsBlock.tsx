import { useStore } from '../../store';
import { DAYS_HE } from '../../types';

export default function RequirementsBlock() {
  const { requirements, setRequirements } = useStore();

  const fields = [
    { key: 'minBokker', label: 'בוקר' },
    { key: 'minTzohorayim', label: 'צהריים' },
    { key: 'minLayla', label: 'לילה' },
    { key: 'minMituemes', label: 'מתואמת' },
  ] as const;

  const isValid = fields.every(f => (requirements[f.key] ?? 0) >= 1);

  return (
    <div className="bg-white rounded-xl shadow-sm border p-4 space-y-4">
      <div className="font-bold text-gray-800 text-base border-b pb-2">📋 בלוק 3 – דרישות משמרות</div>

      {/* Min per shift type */}
      <div>
        <div className="text-sm text-gray-500 mb-2">מינימום בלשים לכל סוג משמרת</div>
        <div className="grid grid-cols-2 gap-3">
          {fields.map(({ key, label }) => {
            const val = requirements[key] ?? 0;
            const ok = val >= 1;
            return (
              <div key={key}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                <input
                  type="number"
                  min={0}
                  max={7}
                  value={val}
                  onChange={e => setRequirements({ [key]: parseInt(e.target.value) || 0 })}
                  className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2
                    ${ok ? 'border-green-400 focus:ring-green-300' : 'border-red-400 focus:ring-red-300 bg-red-50'}`}
                />
                {!ok && <div className="text-xs text-red-500 mt-1">יש להזין לפחות 1</div>}
              </div>
            );
          })}
        </div>
        {!isValid && (
          <div className="mt-3 text-xs bg-red-50 border border-red-200 rounded-lg p-2 text-red-600">
            ⛔ יש להשלים את כל שדות הדרישות לפני יצירת סידור
          </div>
        )}
      </div>

      {/* Per-day notes + other */}
      <div>
        <div className="text-sm text-gray-500 mb-2">הערות ואחר לפי יום</div>
        <div className="space-y-3">
          {DAYS_HE.map((day, i) => (
            <div key={i} className="border rounded-lg p-3 bg-gray-50 space-y-2">
              <div className="font-medium text-sm text-gray-700">{day}</div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs text-gray-500">הערות</label>
                  <textarea
                    rows={2}
                    placeholder={'הערה לסידור... (נקודה = שורה חדשה)'}
                    value={requirements.dayNotes?.[String(i)] || ''}
                    onChange={e => setRequirements({
                      dayNotes: { ...requirements.dayNotes, [String(i)]: e.target.value }
                    })}
                    className="w-full border rounded px-2 py-1 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-blue-300"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500">אחר</label>
                  <textarea
                    rows={2}
                    placeholder={'מידע נוסף... (נקודה = שורה חדשה)'}
                    value={requirements.dayOther?.[String(i)] || ''}
                    onChange={e => setRequirements({
                      dayOther: { ...requirements.dayOther, [String(i)]: e.target.value }
                    })}
                    className="w-full border rounded px-2 py-1 text-xs resize-none focus:outline-none focus:ring-1 focus:ring-blue-300"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
