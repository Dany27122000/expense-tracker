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
  note?: string | null;
}
