import { Outlet, NavLink } from 'react-router-dom';

const navItems = [
  { to: '/', label: 'סידור עבודה', icon: '📅' },
  { to: '/employees', label: 'כוח אדם', icon: '👥' },
  { to: '/rules', label: 'כללים ואילוצים', icon: '⚙️' },
];

export default function AppShell() {
  return (
    <div className="min-h-screen flex flex-row-reverse bg-gray-50">
      {/* Sidebar */}
      <aside className="w-52 bg-blue-900 text-white flex flex-col shadow-xl">
        <div className="p-4 border-b border-blue-700">
          <div className="text-sm font-bold text-blue-200 mb-1">מחלקת מודיעין</div>
          <div className="text-xl font-bold">חברון</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                 ${isActive
                  ? 'bg-blue-700 text-white'
                  : 'text-blue-100 hover:bg-blue-800'}`
              }
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <div className="p-3 text-xs text-blue-400 border-t border-blue-700">
          מערכת ניהול סידורים v1.0
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
}
