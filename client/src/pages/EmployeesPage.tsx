import { useEffect } from 'react';
import { useStore } from '../store';
import EmployeeTable from '../components/employees/EmployeeTable';

export default function EmployeesPage() {
  const { fetchEmployees, employees, loadingEmployees } = useStore();

  useEffect(() => {
    fetchEmployees();
  }, []);

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">ניהול כוח אדם</h1>
        <div className="text-sm text-gray-500 mt-1">
          סה"כ {employees.length} עובדים פעילים ·{' '}
          {employees.filter(e => e.team === 'detectives').length} בלשים ·{' '}
          {employees.filter(e => e.team === 'morning').length} עובדי בוקר
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6 text-sm text-blue-800">
        <div className="font-bold mb-1">📌 הסבר</div>
        <ul className="space-y-1 text-xs">
          <li>• <strong>צוות בלשים</strong>: שיבוץ דינמי לכל סוגי המשמרות, 7 ימים בשבוע</li>
          <li>• <strong>צוות בוקר</strong>: בוקר בלבד ראשון-חמישי, פגרה שישי-שבת (override ידני בלבד)</li>
          <li>• לחץ על עובד לצפייה ועריכת אילוצים ובקשות</li>
        </ul>
      </div>

      {loadingEmployees ? (
        <div className="text-center py-12 text-gray-400">טוען עובדים...</div>
      ) : (
        <EmployeeTable />
      )}
    </div>
  );
}
