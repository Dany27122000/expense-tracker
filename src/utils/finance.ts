import type { Category, Transaction } from '@/types/expense';

const currencyFormatter = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  return Number.isNaN(parsed.getTime())
    ? isoDate
    : dateFormatter.format(parsed);
}

export interface FinanceTotals {
  totalIncome: number;
  totalExpense: number;
  balance: number;
}

export function calculateTotals(transactions: Transaction[]): FinanceTotals {
  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
    }
  }

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
  };
}

export interface CategorySpendingItem {
  category: Category;
  spent: number;
  percent: number;
  rawPercent: number;
  isOverLimit: boolean;
}

export function calculateCategorySpending(
  transactions: Transaction[],
  categories: Category[],
  monthPrefix?: string
): CategorySpendingItem[] {
  const expensesByCategory = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    if (monthPrefix && !tx.date.startsWith(monthPrefix)) continue;

    const current = expensesByCategory.get(tx.categoryId) ?? 0;
    expensesByCategory.set(tx.categoryId, current + tx.amount);
  }

  return categories
    .filter((cat) => cat.monthlyLimit > 0)
    .map((category) => {
      const spent = expensesByCategory.get(category.id) ?? 0;
      const rawPercent = Math.round((spent / category.monthlyLimit) * 100);
      return {
        category,
        spent,
        percent: Math.min(rawPercent, 100),
        rawPercent,
        isOverLimit: spent > category.monthlyLimit,
      };
    });
}

export interface TransactionFilters {
  query?: string;
  categoryId?: string;
  type?: 'all' | 'expense' | 'income';
}

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters
): Transaction[] {
  const normalizedQuery = filters.query?.trim().toLowerCase() ?? '';

  return transactions
    .filter((tx) => {
      if (filters.type && filters.type !== 'all' && tx.type !== filters.type) {
        return false;
      }

      if (
        filters.categoryId &&
        filters.categoryId !== 'all' &&
        tx.categoryId !== filters.categoryId
      ) {
        return false;
      }

      if (normalizedQuery) {
        const inTitle = tx.title.toLowerCase().includes(normalizedQuery);
        const inNote =
          tx.note?.toLowerCase().includes(normalizedQuery) ?? false;
        if (!inTitle && !inNote) return false;
      }

      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
