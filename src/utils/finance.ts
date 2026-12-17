import type { Category, Transaction } from '@/types/expense';

export interface FinanceTotals {
  balance: number;
  totalIncome: number;
  totalExpense: number;
}

export interface CategorySpending {
  category: Category;
  spent: number;
  percentage: number;
  isOverLimit: boolean;
}

export interface MonthOption {
  value: string;
  label: string;
}

export function buildMonthOptions(transactions: Transaction[]): MonthOption[] {
  const monthKeys = new Set<string>();
  const now = new Date();

  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    monthKeys.add(key);
  }

  for (const tx of transactions) {
    if (tx.date && tx.date.length >= 7) {
      monthKeys.add(tx.date.slice(0, 7));
    }
  }

  return Array.from(monthKeys)
    .sort((a, b) => b.localeCompare(a))
    .map((key) => {
      const [year, month] = key.split('-').map(Number);
      const date = new Date(year, month - 1, 1);
      const rawLabel = new Intl.DateTimeFormat('ru-RU', {
        month: 'long',
        year: 'numeric',
      }).format(date);
      const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);
      return { value: key, label };
    });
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
    balance: totalIncome - totalExpense,
    totalIncome,
    totalExpense,
  };
}

export function calculateCategorySpending(
  transactions: Transaction[],
  categories: Category[],
  monthPrefix?: string
): CategorySpending[] {
  const spentByCategory = new Map<string, number>();

  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    if (monthPrefix && !tx.date.startsWith(monthPrefix)) continue;

    const current = spentByCategory.get(tx.categoryId) ?? 0;
    spentByCategory.set(tx.categoryId, current + tx.amount);
  }

  return categories
    .filter((cat) => cat.monthlyLimit > 0)
    .map((category) => {
      const spent = spentByCategory.get(category.id) ?? 0;
      const rawPercentage = (spent / category.monthlyLimit) * 100;

      return {
        category,
        spent,
        percentage: Math.min(Math.round(rawPercentage), 100),
        isOverLimit: spent > category.monthlyLimit,
      };
    });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(isoDate));
}

export interface TransactionFilters {
  query?: string;
  categoryId?: string;
  type?: 'all' | 'expense' | 'income';
  month?: string;
}

export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters
): Transaction[] {
  const normalizedQuery = filters.query?.trim().toLowerCase() ?? '';

  return transactions
    .filter((tx) => {
      if (filters.month && filters.month !== 'all') {
        if (!tx.date.startsWith(filters.month)) return false;
      }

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
