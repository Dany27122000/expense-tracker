import type { Category, Transaction } from '@/types/expense';

export const initialCategories: Category[] = [
  { id: 'cat-food', name: 'Продукты', monthlyLimit: 25000, color: '#10b981' },
  {
    id: 'cat-transport',
    name: 'Транспорт',
    monthlyLimit: 8000,
    color: '#3b82f6',
  },
  {
    id: 'cat-cafe',
    name: 'Кафе и рестораны',
    monthlyLimit: 12000,
    color: '#f59e0b',
  },
  { id: 'cat-fun', name: 'Развлечения', monthlyLimit: 10000, color: '#8b5cf6' },
  { id: 'cat-salary', name: 'Зарплата', monthlyLimit: 0, color: '#059669' },
];

export const initialTransactions: Transaction[] = [
  {
    id: 'tx-1',
    title: 'Аванс за декабрь',
    amount: 75000,
    type: 'income',
    categoryId: 'cat-salary',
    date: '2026-12-05',
    note: 'Основное место работы',
  },
  {
    id: 'tx-2',
    title: 'Закупка продуктов на неделю',
    amount: 4850,
    type: 'expense',
    categoryId: 'cat-food',
    date: '2026-12-06',
    note: 'Супермаркет у дома',
  },
  {
    id: 'tx-3',
    title: 'Такси до офиса',
    amount: 620,
    type: 'expense',
    categoryId: 'cat-transport',
    date: '2026-12-07',
  },
  {
    id: 'tx-4',
    title: 'Кофе и завтрак',
    amount: 890,
    type: 'expense',
    categoryId: 'cat-cafe',
    date: '2026-12-08',
    note: 'Кофейня перед созвоном',
  },
  {
    id: 'tx-5',
    title: 'Билеты в кино',
    amount: 1400,
    type: 'expense',
    categoryId: 'cat-fun',
    date: '2026-12-10',
  },
];
