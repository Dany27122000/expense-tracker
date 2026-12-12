import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useExpensesDispatch } from '@/context/ExpensesContext';
import { expensesApi } from '@/services/expensesApi';
import type { Category, Transaction, TransactionType } from '@/types/expense';

interface Props {
  transaction: Transaction;
  categories: Category[];
}

export function EditTransactionForm({ transaction, categories }: Props) {
  const dispatch = useExpensesDispatch();
  const navigate = useNavigate();

  const [title, setTitle] = useState(transaction.title);
  const [amount, setAmount] = useState(String(transaction.amount));
  const [type, setType] = useState<TransactionType>(transaction.type);
  const [categoryId, setCategoryId] = useState(transaction.categoryId);
  const [date, setDate] = useState(transaction.date);
  const [note, setNote] = useState(transaction.note ?? '');
  const [isSaving, setIsSaving] = useState(false);

  const numericAmount = Number(amount);
  const isValid =
    title.trim().length > 0 &&
    !Number.isNaN(numericAmount) &&
    numericAmount > 0 &&
    Boolean(categoryId);

  const hasChanges =
    title.trim() !== transaction.title ||
    numericAmount !== transaction.amount ||
    type !== transaction.type ||
    categoryId !== transaction.categoryId ||
    date !== transaction.date ||
    note.trim() !== (transaction.note ?? '');

  const selectedCategoryName =
    categories.find((c) => c.id === categoryId)?.name ?? 'Выберите категорию';

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isValid || !hasChanges) return;

    setIsSaving(true);
    try {
      const updated = await expensesApi.updateTransaction({
        id: transaction.id,
        title: title.trim(),
        amount: numericAmount,
        type,
        categoryId,
        date,
        note: note.trim() || undefined,
      });

      dispatch({ type: 'UPDATE_TRANSACTION', payload: updated });
      navigate('/transactions');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Тип операции</Label>
          <Select
            value={type}
            onValueChange={(val) => {
              if (val === 'expense' || val === 'income') setType(val);
            }}
          >
            <SelectTrigger className="w-full cursor-pointer hover:bg-zinc-50 transition-colors">
              <SelectValue>
                {type === 'expense' ? 'Расход' : 'Доход'}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="expense" className="cursor-pointer">
                Расход
              </SelectItem>
              <SelectItem value="income" className="cursor-pointer">
                Доход
              </SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-amount">Сумма (₽)</Label>
          <Input
            id="edit-amount"
            type="number"
            min="1"
            step="any"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="edit-title">Название</Label>
        <Input
          id="edit-title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label>Категория</Label>
          <Select
            value={categoryId}
            onValueChange={(val) => {
              if (val) setCategoryId(val);
            }}
          >
            <SelectTrigger className="w-full cursor-pointer hover:bg-zinc-50 transition-colors">
              <SelectValue>{selectedCategoryName}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem
                  key={cat.id}
                  value={cat.id}
                  className="cursor-pointer"
                >
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-date">Дата</Label>
          <Input
            id="edit-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="edit-note">Заметка</Label>
        <Input
          id="edit-note"
          placeholder="Комментарий к операции..."
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => navigate('/transactions')}
          className="cursor-pointer border border-zinc-300 bg-zinc-200/80 text-zinc-900 hover:bg-zinc-300/90 hover:border-zinc-400 transition-colors"
        >
          Отмена
        </Button>
        <Button
          type="submit"
          disabled={!isValid || !hasChanges || isSaving}
          className="cursor-pointer hover:bg-zinc-800 disabled:cursor-not-allowed transition-colors"
        >
          {isSaving ? 'Сохранение...' : 'Сохранить изменения'}
        </Button>
      </div>
    </form>
  );
}
