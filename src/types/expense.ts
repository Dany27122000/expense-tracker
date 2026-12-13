export type TransactionType = 'expense' | 'income';

export interface Category {
  id: string;
  name: string;
  monthlyLimit: number;
  color: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
  note?: string;
}

export interface ExpensesState {
  transactions: Transaction[];
  categories: Category[];
  isLoading: boolean;
  error: string | null;
}

export type ExpensesAction =
  | { type: 'FETCH_START' }
  | {
      type: 'FETCH_SUCCESS';
      payload: { transactions: Transaction[]; categories: Category[] };
    }
  | { type: 'FETCH_ERROR'; payload: string }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: Category }
  | { type: 'DELETE_CATEGORY'; payload: string }
  | {
      type: 'UPDATE_CATEGORY_LIMIT';
      payload: { categoryId: string; monthlyLimit: number };
    };
