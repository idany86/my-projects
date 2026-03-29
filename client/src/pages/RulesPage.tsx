export default function RulesPage() {
  const rules = [
    {
      level: 1,
      title: 'Override ידני',
      severity: 'manual',
      description: 'שיבוץ ידני נועל את התא ומותר לפרוץ כל כלל אחר. מסומן כ"אזהרת בטיחות" בממשק.',
      icon: '🔐',
    },
    {
      level: 2,
      title: 'בטיחות קשיחה',
      severity: 'error',
      description: 'לא ניתן לשבץ בוקר אחרי לילה. מקסימום 2 לילות ברצף. לא ניתן לשבץ לילה לפני ח"ש.',
      icon: '🚨',
      items: ['לא בוקר אחרי לילה', 'מקס׳ 2 לילות ברצף', 'לא לילה לפני ח"ש'],
    },
    {
      level: 3,
      title: 'הגנת רצפים',
      severity: 'warning',
      description: 'חסימת רצפי משמרות מסוכנים. עדיפות למתואמת אחרי לילה.',
      icon: '🔄',
      items: ['חסום: בוקר → צהריים → לילה', 'חסום: לילה → צהריים → לילה', 'עדיף: מתואמת אחרי לילה'],
    },
    {
      level: 4,
      title: 'מכסה שבועית',
      severity: 'warning',
      description: 'בדיוק 5 ימי עבודה ו-2 ימי פגרה לכל עובד בצוות הבלשים. חריגה: override ידני בלבד.',
      icon: '📊',
      items: ['5 ימי עבודה', '2 ימי פגרה', 'חריגה: ידני בלבד'],
    },
    {
      level: 5,
      title: 'לוגיקת סוף שבוע',
      severity: 'info',
      description: 'שישי+שבת = פגרה ברירת מחדל. עבודה בסוף שבוע → פיצוי חובה באמצע השבוע.',
      icon: '📅',
      items: ['שישי+שבת = פגרה ברירת מחדל', 'עבודה בסוף שבוע → פיצוי'],
    },
    {
      level: 6,
      title: 'שדות דרישות חובה',
      severity: 'error',
      description: 'חייב קלט תקין (≥1) לכל משמרת לפני יצירת סידור.',
      icon: '📋',
      items: ['בוקר ≥ 1', 'צהריים ≥ 1', 'לילה ≥ 1', 'מתואמת ≥ 1'],
    },
    {
      level: '7.5',
      title: 'כוננים יומיים',
      severity: 'info',
      description: '2 כוננים לכל יום מתחתית הטבלה. כשירים: בלשים שאינם ב-פגרה/ח"ש/מחלה/אישי. חלוקה שוויונית.',
      icon: '⭐',
    },
    {
      level: 7,
      title: 'מנוע הוגנות (Fairness Engine)',
      severity: 'info',
      description: 'Score = עומס_משוקלל + כוננויות + עייפות - |5 - ימי_עבודה|',
      icon: '⚖️',
      items: [
        'לילה: משקל 1.5',
        'צהריים: משקל 1.0',
        'מתואמת: משקל 0.7',
        'כוננות: משקל 0.5',
        'בוקר: משקל 0.3',
        'Tie break: פחות משמרות → הכי פנוי → random',
      ],
    },
  ];

  const severityColors: Record<string, string> = {
    error: 'border-red-300 bg-red-50',
    warning: 'border-amber-300 bg-amber-50',
    info: 'border-blue-200 bg-blue-50',
    manual: 'border-purple-300 bg-purple-50',
  };

  const levelColors: Record<string, string> = {
    error: 'bg-red-600',
    warning: 'bg-amber-500',
    info: 'bg-blue-600',
    manual: 'bg-purple-600',
  };

  return (
    <div className="p-6 max-w-3xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">כללים ולוגיקת סידור</h1>
        <div className="text-sm text-gray-500 mt-1">
          המערכת מיישמת את הכללים הבאים בעת יצירת סידור אוטומטי
        </div>
      </div>

      <div className="space-y-4">
        {rules.map((rule) => (
          <div key={rule.level} className={`border rounded-xl p-4 ${severityColors[rule.severity]}`}>
            <div className="flex items-start gap-3">
              <div className={`text-white text-xs font-bold px-2 py-1 rounded-full ${levelColors[rule.severity]}`}>
                L{rule.level}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span>{rule.icon}</span>
                  <span className="font-bold text-gray-800">{rule.title}</span>
                </div>
                <div className="text-sm text-gray-600 mb-2">{rule.description}</div>
                {rule.items && (
                  <ul className="space-y-0.5">
                    {rule.items.map((item, i) => (
                      <li key={i} className="text-xs text-gray-600 flex gap-1.5">
                        <span>•</span><span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
