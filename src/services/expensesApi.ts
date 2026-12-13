import { initialCategories, initialTransactions } from '@/data/mockData';
import type { Category, Transaction } from '@/types/expense';

const STORAGE_KEYS = {
  TRANSACTIONS: 'expense_tracker_transactions_v1',
  CATEGORIES: 'expense_tracker_categories_v1',
};

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms));

function readFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeToStorage<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

export const expensesApi = {
  async fetchInitialData(): Promise<{
    transactions: Transaction[];
    categories: Category[];
  }> {
    await delay();
    const transactions = readFromStorage(
      STORAGE_KEYS.TRANSACTIONS,
      initialTransactions
    );
    const categories = readFromStorage(
      STORAGE_KEYS.CATEGORIES,
      initialCategories
    );

    if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
      writeToStorage(STORAGE_KEYS.TRANSACTIONS, transactions);
    }
    if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
      writeToStorage(STORAGE_KEYS.CATEGORIES, categories);
    }

    return { transactions, categories };
  },

  async createTransaction(data: Omit<Transaction, 'id'>): Promise<Transaction> {
    await delay();
    const current = readFromStorage(
      STORAGE_KEYS.TRANSACTIONS,
      initialTransactions
    );
    const newTx: Transaction = {
      ...data,
      id: crypto.randomUUID(),
    };
    writeToStorage(STORAGE_KEYS.TRANSACTIONS, [newTx, ...current]);
    return newTx;
  },

  async updateTransaction(updated: Transaction): Promise<Transaction> {
    await delay();
    const current = readFromStorage(
      STORAGE_KEYS.TRANSACTIONS,
      initialTransactions
    );
    const next = current.map((tx) => (tx.id === updated.id ? updated : tx));
    writeToStorage(STORAGE_KEYS.TRANSACTIONS, next);
    return updated;
  },

  async deleteTransaction(id: string): Promise<string> {
    await delay();
    const current = readFromStorage(
      STORAGE_KEYS.TRANSACTIONS,
      initialTransactions
    );
    const next = current.filter((tx) => tx.id !== id);
    writeToStorage(STORAGE_KEYS.TRANSACTIONS, next);
    return id;
  },

  async createCategory(data: Omit<Category, 'id'>): Promise<Category> {
    await delay();
    const current = readFromStorage(STORAGE_KEYS.CATEGORIES, initialCategories);
    const newCategory: Category = {
      ...data,
      id: crypto.randomUUID(),
    };
    writeToStorage(STORAGE_KEYS.CATEGORIES, [...current, newCategory]);
    return newCategory;
  },

  async updateCategory(updated: Category): Promise<Category> {
    await delay();
    const current = readFromStorage(STORAGE_KEYS.CATEGORIES, initialCategories);
    const next = current.map((cat) => (cat.id === updated.id ? updated : cat));
    writeToStorage(STORAGE_KEYS.CATEGORIES, next);
    return updated;
  },

  async deleteCategory(id: string): Promise<string> {
    await delay();
    const current = readFromStorage(STORAGE_KEYS.CATEGORIES, initialCategories);
    const next = current.filter((cat) => cat.id !== id);
    writeToStorage(STORAGE_KEYS.CATEGORIES, next);
    return id;
  },

  async updateCategoryLimit(
    categoryId: string,
    monthlyLimit: number
  ): Promise<{ categoryId: string; monthlyLimit: number }> {
    await delay();
    const current = readFromStorage(STORAGE_KEYS.CATEGORIES, initialCategories);
    const next = current.map((cat) =>
      cat.id === categoryId ? { ...cat, monthlyLimit } : cat
    );
    writeToStorage(STORAGE_KEYS.CATEGORIES, next);
    return { categoryId, monthlyLimit };
  },
};
