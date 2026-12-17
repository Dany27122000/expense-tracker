import { describe, expect, it } from 'vitest';
import type { Category, Transaction } from '@/types/expense';
import {
  buildMonthOptions,
  calculateCategorySpending,
  calculateTotals,
  filterTransactions,
} from './finance';

const mockCategories: Category[] = [
  { id: 'cat-1', name: 'Продукты', monthlyLimit: 10000, color: '#10b981' },
  { id: 'cat-2', name: 'Зарплата', monthlyLimit: 0, color: '#059669' },
];

const mockTransactions: Transaction[] = [
  {
    id: 'tx-1',
    title: 'Зарплата',
    amount: 50000,
    type: 'income',
    categoryId: 'cat-2',
    date: '2026-12-05',
  },
  {
    id: 'tx-2',
    title: 'Супермаркет',
    amount: 12500,
    type: 'expense',
    categoryId: 'cat-1',
    date: '2026-12-06',
    note: 'Продукты на неделю',
  },
  {
    id: 'tx-3',
    title: 'Продукты в ноябре',
    amount: 4000,
    type: 'expense',
    categoryId: 'cat-1',
    date: '2026-11-15',
  },
];

describe('finance utils', () => {
  it('calculates income, expense and balance correctly', () => {
    const totals = calculateTotals(mockTransactions);
    expect(totals).toEqual({
      totalIncome: 50000,
      totalExpense: 16500,
      balance: 33500,
    });
  });

  it('detects monthly category limit overflow', () => {
    const spending = calculateCategorySpending(
      mockTransactions,
      mockCategories,
      '2026-12'
    );
    expect(spending).toHaveLength(1);
    expect(spending[0]).toMatchObject({
      spent: 12500,
      percentage: 100,
      isOverLimit: true,
    });
  });

  it('filters transactions by month and search query', () => {
    const filtered = filterTransactions(mockTransactions, {
      month: '2026-12',
      query: 'неделю',
    });
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('tx-2');
  });

  it('generates at least 12 monthly options', () => {
    const options = buildMonthOptions(mockTransactions);
    expect(options.length).toBeGreaterThanOrEqual(12);
    expect(options.some((o) => o.value === '2026-12')).toBe(true);
  });
});
