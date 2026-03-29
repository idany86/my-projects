import dayjs from 'dayjs';
import 'dayjs/locale/he';
import { useStore } from '../../store';

dayjs.locale('he');

export default function WeekNavigator() {
  const { currentWeekStart, setWeekStart } = useStore();

  const weekStart = dayjs(currentWeekStart);
  const weekEnd = weekStart.add(6, 'day');

  const prev = () => setWeekStart(weekStart.subtract(7, 'day').format('YYYY-MM-DD'));
  const next = () => setWeekStart(weekStart.add(7, 'day').format('YYYY-MM-DD'));
  const today = () => {
    const d = dayjs();
    setWeekStart(d.subtract(d.day(), 'day').format('YYYY-MM-DD'));
  };

  return (
    <div className="flex items-center gap-3">
      <button onClick={next} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 text-lg font-bold" title="שבוע הבא">
        ›
      </button>
      <div className="text-center">
        <div className="font-bold text-gray-900 text-sm">
          {weekStart.format('DD/MM/YYYY')} – {weekEnd.format('DD/MM/YYYY')}
        </div>
        <div className="text-xs text-gray-500">שבוע {weekStart.week()}/{weekStart.year()}</div>
      </div>
      <button onClick={prev} className="p-2 rounded-lg hover:bg-gray-100 text-gray-600 text-lg font-bold" title="שבוע קודם">
        ‹
      </button>
      <button onClick={today} className="px-3 py-1 rounded-lg border border-gray-300 text-sm text-gray-600 hover:bg-gray-100">
        השבוע
      </button>
    </div>
  );
}
