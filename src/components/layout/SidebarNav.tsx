'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ArrowLeftRight, Tags, Wallet } from 'lucide-react';
import { WalletWidget } from '@/components/layout/WalletWidget';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/', label: 'Дашборд', icon: LayoutDashboard, exact: true },
  {
    href: '/transactions',
    label: 'Транзакции',
    icon: ArrowLeftRight,
    exact: false,
  },
  {
    href: '/categories',
    label: 'Категории и лимиты',
    icon: Tags,
    exact: false,
  },
];

interface Props {
  accessCode: string;
}

export function SidebarNav({ accessCode }: Props) {
  const pathname = usePathname();

  return (
    <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r bg-white p-4 flex flex-col">
      <div className="flex items-center gap-2.5 px-2 py-3 mb-4 border-b">
        <div className="p-2 bg-zinc-900 text-white rounded-lg">
          <Wallet className="w-5 h-5" />
        </div>
        <span className="font-bold text-lg tracking-tight">ExpenseTracker</span>
      </div>

      <nav className="flex md:flex-col gap-1 overflow-x-auto">
        {navItems.map(({ href, label, icon: Icon, exact }) => {
          const isActive = exact
            ? pathname === href
            : pathname.startsWith(href);

          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors whitespace-nowrap',
                isActive
                  ? 'bg-zinc-900 text-white'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      <WalletWidget accessCode={accessCode} />
    </aside>
  );
}
