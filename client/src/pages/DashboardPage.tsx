import { useEffect } from 'react';
import { useStore } from '../store';
import WeekNavigator from '../components/schedule/WeekNavigator';
import WeeklyGrid from '../components/schedule/WeeklyGrid';
import ConflictBanner from '../components/schedule/ConflictBanner';
import RequirementsBlock from '../components/schedule/RequirementsBlock';

export default function DashboardPage() {
  const {
    fetchEmployees, fetchSchedule, generateSchedule, previewSchedule, publishSchedule, downloadWord,
    loadingSchedule, schedule, requirements, conflicts, previewMode, currentWeekStart,
  } = useStore();

  useEffect(() => {
    fetchEmployees();
    fetchSchedule();
  }, [currentWeekStart]);

  const isRequirementsValid =
    (requirements.minBokker ?? 0) >= 1 &&
    (requirements.minTzohorayim ?? 0) >= 1 &&
    (requirements.minLayla ?? 0) >= 1 &&
    (requirements.minMituemes ?? 0) >= 1;

  return (
    <div className="flex gap-0 h-screen overflow-hidden">
      {/* Right panel: Requirements */}
      <div className="w-80 flex-shrink-0 overflow-y-auto border-l bg-gray-50 p-4">
        <RequirementsBlock />
      </div>

      {/* Main area */}
      <div className="flex-1 overflow-y-auto p-6">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">סידור עבודה</h1>
            <div className="text-sm text-gray-500">משרד מודיעין / בילוש – חברון</div>
          </div>
          <div className="flex items-center gap-3 flex-wrap justify-end">
            <WeekNavigator />
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mb-4 flex-wrap">
          {/* Preview */}
          <button
            onClick={previewSchedule}
            disabled={!isRequirementsValid || loadingSchedule}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm
              ${!isRequirementsValid
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-amber-500 hover:bg-amber-600 text-white'}`}
          >
            {loadingSchedule && previewMode ? (
              <span className="animate-pulse-slow">⏳ מחשב...</span>
            ) : '👁 תצוגה מקדימה'}
          </button>

          {/* Generate */}
          <button
            onClick={generateSchedule}
            disabled={!isRequirementsValid || loadingSchedule}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all shadow-sm
              ${!isRequirementsValid
                ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                : 'bg-blue-700 hover:bg-blue-800 text-white'}`}
          >
            {loadingSchedule && !previewMode ? (
              <span className="animate-pulse-slow">⚙️ יוצר סידור...</span>
            ) : '⚙️ צור סידור אוטומטי'}
          </button>

          {schedule && (
            <>
              {/* Publish */}
              <button
                onClick={publishSchedule}
                disabled={schedule.status === 'published'}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold shadow-sm
                  ${schedule.status === 'published'
                    ? 'bg-green-100 text-green-700 cursor-default'
                    : 'bg-green-600 hover:bg-green-700 text-white'}`}
              >
                {schedule.status === 'published' ? '✅ פורסם' : '📢 פרסם סידור'}
              </button>

              {/* Download Word */}
              <button
                onClick={downloadWord}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-gray-700 hover:bg-gray-800 text-white shadow-sm"
              >
                📄 הורד Word
              </button>
            </>
          )}
        </div>

        {/* Status chips */}
        <div className="flex items-center gap-3 mb-4 text-xs flex-wrap">
          {!isRequirementsValid && (
            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full font-medium">
              ⛔ השלם דרישות ליצירת סידור
            </span>
          )}
          {schedule && (
            <span className={`px-3 py-1 rounded-full font-medium ${
              schedule.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
            }`}>
              {schedule.status === 'published' ? '✅ סידור פורסם' : '📝 טיוטה'}
            </span>
          )}
          {conflicts.length > 0 && (
            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full font-medium">
              🚨 {conflicts.filter(c => c.severity === 'error').length} שגיאות,{' '}
              {conflicts.filter(c => c.severity === 'warning').length} אזהרות
            </span>
          )}
          {previewMode && (
            <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full font-medium animate-pulse-slow">
              👁 תצוגה מקדימה בלבד
            </span>
          )}
        </div>

        {/* Conflict banner */}
        <ConflictBanner />

        {/* Schedule grid */}
        {loadingSchedule ? (
          <div className="flex items-center justify-center h-64 text-gray-400">
            <div className="text-center">
              <div className="text-4xl mb-3 animate-pulse-slow">⚙️</div>
              <div>מחשב סידור אוטומטי...</div>
            </div>
          </div>
        ) : schedule ? (
          <WeeklyGrid />
        ) : (
          <div className="flex items-center justify-center h-64 text-gray-400">
            <div className="text-center">
              <div className="text-5xl mb-4">📅</div>
              <div className="text-lg font-medium text-gray-600 mb-2">אין סידור לשבוע זה</div>
              <div className="text-sm">הגדר את הדרישות ולחץ "צור סידור אוטומטי"</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
