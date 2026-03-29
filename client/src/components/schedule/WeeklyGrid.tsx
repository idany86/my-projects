import { useState } from 'react';
import dayjs from 'dayjs';
import { useStore } from '../../store';
import { DAYS_HE, ALL_SHIFTS, type ShiftType } from '../../types';
import ShiftBadge from '../shared/ShiftBadge';

export default function WeeklyGrid() {
  const { schedule, employees, overrideSlot, conflicts, previewMode } = useStore();
  const [editCell, setEditCell] = useState<{ empId: string; dayIdx: number } | null>(null);
  const [selectedShift, setSelectedShift] = useState<ShiftType>('פגרה');

  if (!schedule) return null;

  const empMap = new Map(employees.map(e => [e.id, e]));
  const sortedEmployees = [...employees].sort((a, b) => a.displayOrder - b.displayOrder);
  const detectives = sortedEmployees.filter(e => e.team === 'detectives');
  const morningTeam = sortedEmployees.filter(e => e.team === 'morning');

  // Conflict lookup: empId+date → conflict flags
  const conflictLookup = new Map<string, string[]>();
  for (const c of conflicts) {
    for (const empId of c.affectedEmployeeIds) {
      for (const date of c.affectedDates) {
        const key = `${empId}:${date}`;
        if (!conflictLookup.has(key)) conflictLookup.set(key, []);
        conflictLookup.get(key)!.push(c.message);
      }
    }
  }

  const handleCellClick = (empId: string, dayIdx: number) => {
    const emp = empMap.get(empId);
    if (emp?.team === 'morning') return; // cannot edit morning team
    setEditCell({ empId, dayIdx });
    // Pre-select current shift
    const day = schedule.days[dayIdx];
    const current = day?.assignments?.find(a => a.employeeId === empId);
    setSelectedShift(current?.shift || 'פגרה');
  };

  const handleSaveOverride = async () => {
    if (!editCell) return;
    const isSafety = window.confirm(
      `האם שיבוץ זה מפר כלל בטיחות? לחץ אישור אם כן (יסומן כ"אזהרת בטיחות")`
    );
    await overrideSlot(editCell.empId, editCell.dayIdx, selectedShift, isSafety);
    setEditCell(null);
  };

  const renderEmployeeRows = (empGroup: typeof detectives, groupLabel: string, groupBg: string) => (
    <>
      <tr>
        <td colSpan={8} className={`${groupBg} px-3 py-1.5 text-xs font-bold text-gray-600 border-b`}>
          {groupLabel}
        </td>
      </tr>
      {empGroup.map(emp => (
        <tr key={emp.id} className="hover:bg-blue-50 transition-colors">
          <td className="px-3 py-2 text-sm font-medium text-gray-800 border-b border-r whitespace-nowrap sticky right-0 bg-white z-10">
            {emp.name}
          </td>
          {schedule.days.map((day, dayIdx) => {
            const assignment = day.assignments?.find(a => a.employeeId === emp.id);
            const shift = assignment?.shift;
            const conflictMsgs = shift ? conflictLookup.get(`${emp.id}:${day.date}`) : undefined;
            const isEditing = editCell?.empId === emp.id && editCell.dayIdx === dayIdx;

            return (
              <td
                key={dayIdx}
                className={`text-center py-2 px-1 border-b border-r cursor-pointer ${conflictMsgs ? 'bg-red-50' : ''}`}
                onClick={() => handleCellClick(emp.id, dayIdx)}
                title={conflictMsgs?.join('\n')}
              >
                {isEditing ? (
                  <div className="flex flex-col gap-1 items-center" onClick={e => e.stopPropagation()}>
                    <select
                      value={selectedShift}
                      onChange={e => setSelectedShift(e.target.value as ShiftType)}
                      className="text-xs border rounded px-1 py-0.5 w-24"
                      autoFocus
                    >
                      {ALL_SHIFTS.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                    <div className="flex gap-1">
                      <button onClick={handleSaveOverride} className="text-xs bg-blue-600 text-white px-2 py-0.5 rounded">שמור</button>
                      <button onClick={() => setEditCell(null)} className="text-xs bg-gray-300 px-2 py-0.5 rounded">ביטול</button>
                    </div>
                  </div>
                ) : shift ? (
                  <div className="relative">
                    <ShiftBadge
                      shift={shift}
                      isManual={assignment?.isManual}
                      safetyWarning={assignment?.safetyWarning}
                      isOnCall={assignment?.isOnCall}
                      small
                    />
                    {conflictMsgs && <span className="absolute -top-1 -left-1 text-red-500 text-xs">⚠</span>}
                  </div>
                ) : (
                  <span className="text-gray-300 text-xs">–</span>
                )}
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );

  return (
    <div className="overflow-auto rounded-xl shadow border bg-white">
      {previewMode && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-sm text-amber-700 font-medium">
          👁 מצב תצוגה מקדימה – הסידור לא נשמר עדיין
        </div>
      )}
      <table className="w-full border-collapse text-sm min-w-max">
        <thead>
          <tr className="bg-blue-800 text-white">
            <th className="px-3 py-3 text-right font-semibold sticky right-0 bg-blue-800 z-20 min-w-[120px]">שם</th>
            {schedule.days.map((day, i) => {
              const dateStr = dayjs(day.date).format('DD/MM');
              const isWeekend = day.dayOfWeek >= 5;
              return (
                <th key={i} className={`px-3 py-3 text-center font-semibold min-w-[90px] ${isWeekend ? 'bg-blue-900' : ''}`}>
                  <div>{DAYS_HE[i]}</div>
                  <div className="text-xs font-normal text-blue-200">{dateStr}</div>
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {renderEmployeeRows(detectives, '👤 צוות בלשים', 'bg-blue-50')}
          {renderEmployeeRows(morningTeam, '🌅 צוות בוקר', 'bg-orange-50')}

          {/* On-call row */}
          <tr className="bg-yellow-50">
            <td className="px-3 py-2 text-sm font-bold text-gray-700 border-b border-r sticky right-0 bg-yellow-50 z-10">
              ⭐ כוננים
            </td>
            {schedule.days.map((day, i) => {
              const onCallNames = (day.onCallEmployeeIds || [])
                .map(id => empMap.get(id)?.name || '?')
                .join(', ');
              return (
                <td key={i} className="text-center py-2 px-2 text-xs border-b border-r text-gray-700 font-medium">
                  {onCallNames || <span className="text-gray-300">–</span>}
                </td>
              );
            })}
          </tr>

          {/* Notes row */}
          <tr className="bg-gray-50">
            <td className="px-3 py-2 text-sm font-medium text-gray-600 border-b border-r sticky right-0 bg-gray-50 z-10">
              📝 הערות
            </td>
            {schedule.days.map((day, i) => (
              <td key={i} className="text-xs text-gray-600 px-2 py-2 border-b border-r whitespace-pre-line">
                {(day.notes || '').replace(/\./g, '\n')}
              </td>
            ))}
          </tr>

          {/* Other row */}
          <tr className="bg-white">
            <td className="px-3 py-2 text-sm font-medium text-gray-600 border-b border-r sticky right-0 bg-white z-10">
              📌 אחר
            </td>
            {schedule.days.map((day, i) => (
              <td key={i} className="text-xs text-gray-600 px-2 py-2 border-b border-r whitespace-pre-line">
                {(day.other || '').replace(/\./g, '\n')}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}
