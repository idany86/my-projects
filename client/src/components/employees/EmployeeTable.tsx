import { useState } from 'react';
import { useStore } from '../../store';
import type { Employee, ShiftType, EmployeeConstraint } from '../../types';
import { ALL_SHIFTS, DAYS_HE } from '../../types';

export default function EmployeeTable() {
  const { employees, addEmployee, removeEmployee, addConstraint, removeConstraint } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTeam, setNewTeam] = useState<'detectives' | 'morning'>('detectives');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [constraintForm, setConstraintForm] = useState<Record<string, any>>({});

  const detectives = employees.filter(e => e.team === 'detectives');
  const morningTeam = employees.filter(e => e.team === 'morning');

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await addEmployee({ name: newName.trim(), team: newTeam });
    setNewName('');
    setShowForm(false);
  };

  const handleAddConstraint = async (empId: string) => {
    const form = constraintForm[empId] || {};
    await addConstraint(empId, {
      employeeId: empId,
      type: form.type || 'blackout',
      daysOfWeek: form.dayOfWeek !== undefined ? [parseInt(form.dayOfWeek)] : [],
      specificDates: form.specificDate ? [form.specificDate] : [],
      preferredShift: form.preferredShift,
      maxDays: form.maxDays ? parseInt(form.maxDays) : undefined,
      weight: form.isHard !== false ? 1 : 0.5,
    });
    setConstraintForm(prev => ({ ...prev, [empId]: {} }));
  };

  const constraintTypeLabels: Record<string, string> = {
    blackout: 'ימים חסומים',
    preference: 'העדפת משמרת',
    max_days_week: "מקס' ימים בשבוע",
    max_consecutive_days: "מקס' ימים ברצף",
  };

  const renderConstraint = (c: EmployeeConstraint, empId: string) => {
    const parts: string[] = [];
    if (c.daysOfWeek?.length) parts.push(`ימים: ${c.daysOfWeek.map(d => DAYS_HE[d]).join(', ')}`);
    if (c.specificDates?.length) parts.push(`תאריכים: ${c.specificDates.join(', ')}`);
    if (c.preferredShift) parts.push(`משמרת: ${c.preferredShift}`);
    if (c.maxDays) parts.push(`מקס': ${c.maxDays}`);
    return (
      <div key={c.id} className="flex items-center justify-between bg-gray-50 rounded px-2 py-1 text-xs">
        <span>
          <span className={`font-medium ${c.weight >= 1 ? 'text-red-600' : 'text-blue-600'}`}>
            {c.weight >= 1 ? '🔒 קשיח' : '💬 רך'} –
          </span>{' '}
          {constraintTypeLabels[c.type] || c.type}: {parts.join(', ')}
        </span>
        <button onClick={() => removeConstraint(empId, c.id)} className="text-red-400 hover:text-red-600 mr-2">✕</button>
      </div>
    );
  };

  const renderGroup = (group: Employee[], label: string, icon: string) => (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <span>{icon}</span>
        <h3 className="font-bold text-gray-700">{label}</h3>
        <span className="text-xs text-gray-400">({group.length} עובדים)</span>
      </div>
      <div className="space-y-2">
        {group.map(emp => (
          <div key={emp.id} className="border rounded-xl overflow-hidden">
            <div
              className="flex items-center justify-between px-4 py-3 bg-white hover:bg-gray-50 cursor-pointer"
              onClick={() => setExpandedId(expandedId === emp.id ? null : emp.id)}
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center font-bold text-sm">
                  {emp.name.charAt(0)}
                </div>
                <div>
                  <div className="font-medium text-gray-800">{emp.name}</div>
                  <div className="text-xs text-gray-400">
                    {emp.team === 'detectives' ? 'בלש' : 'עובד בוקר'}
                    {emp.constraints.length > 0 && ` · ${emp.constraints.length} אילוצים`}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-400 text-lg">{expandedId === emp.id ? '▲' : '▼'}</span>
                <button
                  onClick={e => { e.stopPropagation(); removeEmployee(emp.id); }}
                  className="text-red-400 hover:text-red-600 text-sm px-2 py-1 rounded hover:bg-red-50"
                >
                  מחק
                </button>
              </div>
            </div>

            {expandedId === emp.id && (
              <div className="px-4 pb-4 bg-gray-50 border-t space-y-3">
                {/* Constraints list */}
                <div>
                  <div className="text-xs font-bold text-gray-500 mt-2 mb-1">אילוצים ובקשות:</div>
                  {emp.constraints.length === 0
                    ? <div className="text-xs text-gray-400">אין אילוצים מוגדרים</div>
                    : emp.constraints.map(c => renderConstraint(c, emp.id))}
                </div>

                {/* Add constraint form */}
                <div className="border rounded-lg p-3 bg-white">
                  <div className="text-xs font-bold text-gray-600 mb-2">+ הוסף אילוץ / בקשה</div>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="text-gray-500">סוג</label>
                      <select
                        className="w-full border rounded px-2 py-1 mt-0.5"
                        value={constraintForm[emp.id]?.type || 'blackout'}
                        onChange={e => setConstraintForm(p => ({ ...p, [emp.id]: { ...p[emp.id], type: e.target.value } }))}
                      >
                        {Object.entries(constraintTypeLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-gray-500">יום בשבוע</label>
                      <select
                        className="w-full border rounded px-2 py-1 mt-0.5"
                        value={constraintForm[emp.id]?.dayOfWeek ?? ''}
                        onChange={e => setConstraintForm(p => ({ ...p, [emp.id]: { ...p[emp.id], dayOfWeek: e.target.value } }))}
                      >
                        <option value="">–</option>
                        {DAYS_HE.map((d, i) => <option key={i} value={i}>{d}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="text-gray-500">תאריך ספציפי</label>
                      <input
                        type="date"
                        className="w-full border rounded px-2 py-1 mt-0.5"
                        value={constraintForm[emp.id]?.specificDate || ''}
                        onChange={e => setConstraintForm(p => ({ ...p, [emp.id]: { ...p[emp.id], specificDate: e.target.value } }))}
                      />
                    </div>
                    <div>
                      <label className="text-gray-500">משמרת מועדפת</label>
                      <select
                        className="w-full border rounded px-2 py-1 mt-0.5"
                        value={constraintForm[emp.id]?.preferredShift || ''}
                        onChange={e => setConstraintForm(p => ({ ...p, [emp.id]: { ...p[emp.id], preferredShift: e.target.value } }))}
                      >
                        <option value="">–</option>
                        {ALL_SHIFTS.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="col-span-2 flex items-center gap-3">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={constraintForm[emp.id]?.isHard !== false}
                          onChange={e => setConstraintForm(p => ({ ...p, [emp.id]: { ...p[emp.id], isHard: e.target.checked } }))}
                        />
                        <span>אילוץ קשיח (חובה)</span>
                      </label>
                    </div>
                  </div>
                  <button
                    onClick={() => handleAddConstraint(emp.id)}
                    className="mt-2 w-full bg-blue-600 text-white text-xs py-1.5 rounded-lg hover:bg-blue-700"
                  >
                    הוסף אילוץ
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {renderGroup(detectives, 'צוות בלשים', '🕵️')}
      {renderGroup(morningTeam, 'צוות בוקר', '🌅')}

      {/* Add new employee */}
      {showForm ? (
        <div className="border rounded-xl p-4 bg-white shadow-sm">
          <div className="font-bold text-gray-700 mb-3">הוסף עובד חדש</div>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="שם מלא"
              value={newName}
              onChange={e => setNewName(e.target.value)}
              className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
              onKeyDown={e => e.key === 'Enter' && handleAdd()}
              autoFocus
            />
            <select
              value={newTeam}
              onChange={e => setNewTeam(e.target.value as any)}
              className="border rounded-lg px-3 py-2 text-sm"
            >
              <option value="detectives">צוות בלשים</option>
              <option value="morning">צוות בוקר</option>
            </select>
            <button onClick={handleAdd} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700">
              הוסף
            </button>
            <button onClick={() => setShowForm(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-300">
              ביטול
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="w-full border-2 border-dashed border-blue-300 text-blue-600 rounded-xl py-3 text-sm hover:bg-blue-50 transition-colors"
        >
          + הוסף עובד חדש
        </button>
      )}
    </div>
  );
}
