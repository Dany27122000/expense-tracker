import { describe, it, expect } from 'vitest';
import {
  calculateTotals,
  calculateCategorySpending,
  filterTransactions,
} from './finance';
import type { Category, Transaction } from '@/types/expense';

const mockCategories: Category[] = [
  { id: 'cat-food', name: 'Продукты', monthlyLimit: 10000, color: '#10b981' },
  { id: 'cat-cafe', name: 'Кафе', monthlyLimit: 2000, color: '#f59e0b' },
  { id: 'cat-salary', name: 'Зарплата', monthlyLimit: 0, color: '#059669' },
];

const mockTransactions: Transaction[] = [
  {
    id: '1',
    title: 'Зарплата',
    amount: 50000,
    type: 'income',
    categoryId: 'cat-salary',
    date: '2026-12-05',
  },
  {
    id: '2',
    title: 'Продукты декабрь',
    amount: 4500,
    type: 'expense',
    categoryId: 'cat-food',
    date: '2026-12-10',
  },
  {
    id: '3',
    title: 'Продукты ноябрь (прошлый месяц)',
    amount: 3000,
    type: 'expense',
    categoryId: 'cat-food',
    date: '2026-11-25',
  },
  {
    id: '4',
    title: 'Ресторан (перерасход)',
    amount: 2500,
    type: 'expense',
    categoryId: 'cat-cafe',
    date: '2026-12-11',
  },
];

describe('calculateTotals', () => {
  it('корректно считает общий доход, расход и баланс', () => {
    const result = calculateTotals(mockTransactions);
    expect(result).toEqual({
      totalIncome: 50000,
      totalExpense: 10000,
      balance: 40000,
    });
  });

  it('возвращает нули для пустого списка транзакций', () => {
    expect(calculateTotals([])).toEqual({
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
    });
  });
});

describe('calculateCategorySpending', () => {
  it('фильтрует траты по месяцу, исключает категории без лимита и помечает перерасход', () => {
    const result = calculateCategorySpending(
      mockTransactions,
      mockCategories,
      '2026-12'
    );

    expect(result).toHaveLength(2);

    const food = result.find((item) => item.category.id === 'cat-food');
    expect(food).toMatchObject({
      spent: 4500,
      percent: 45,
      rawPercent: 45,
      isOverLimit: false,
    });

    const cafe = result.find((item) => item.category.id === 'cat-cafe');
    expect(cafe).toMatchObject({
      spent: 2500,
      percent: 100,
      rawPercent: 125,
      isOverLimit: true,
    });
  });
});

describe('filterTransactions', () => {
  it('фильтрует по поисковому запросу без учета регистра (в названии и заметке)', () => {
    const res1 = filterTransactions(mockTransactions, { query: 'ДЕКАБРЬ' });
    expect(res1).toHaveLength(1);
    expect(res1[0].id).toBe('2');

    const res2 = filterTransactions(mockTransactions, { query: 'перерасход' });
    expect(res2).toHaveLength(1);
    expect(res2[0].id).toBe('4');
  });

  it('комбинирует фильтры по типу, категории и сортирует по убыванию даты', () => {
    const res = filterTransactions(mockTransactions, {
      type: 'expense',
      categoryId: 'cat-food',
    });

    expect(res.map((tx) => tx.id)).toEqual(['2', '3']);
  });
});
