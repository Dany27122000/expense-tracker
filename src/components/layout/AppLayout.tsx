import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router';
import { LayoutDashboard, ArrowLeftRight, Tags, Wallet } from 'lucide-react';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/', label: 'Дашборд', icon: LayoutDashboard, end: true },
  {
    to: '/transactions',
    label: 'Транзакции',
    icon: ArrowLeftRight,
    end: false,
  },
  { to: '/categories', label: 'Категории и лимиты', icon: Tags, end: false },
];

export function AppLayout() {
  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50 text-zinc-900">
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r bg-white p-4 flex flex-col">
        <div className="flex items-center gap-2.5 px-2 py-3 mb-4 border-b">
          <div className="p-2 bg-zinc-900 text-white rounded-lg">
            <Wallet className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight">
            ExpenseTracker
          </span>
        </div>

        <nav className="flex md:flex-col gap-1 overflow-x-auto">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap',
                  isActive
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                )
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto">
        <Suspense
          fallback={
            <div className="py-8 text-zinc-500">Загрузка раздела...</div>
          }
        >
          <Outlet />
        </Suspense>
      </main>

      <ToastContainer />
    </div>
  );
}
