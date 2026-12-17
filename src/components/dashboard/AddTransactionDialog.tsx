'use client';

import { useEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import { createTransactionAction } from '@/actions/expenses';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToastStore } from '@/store/useToastStore';
import type { Category, TransactionType } from '@/types/expense';

interface Props {
  categories: Category[];
}

export function AddTransactionDialog({ categories }: Props) {
  const showToast = useToastStore((state) => state.showToast);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => titleInputRef.current?.focus(), 50);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const effectiveCategoryId = categoryId || categories[0]?.id || '';
  const selectedCategoryName =
    categories.find((cat) => cat.id === effectiveCategoryId)?.name ??
    'Выберите категорию';

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || numericAmount <= 0 || !effectiveCategoryId) return;

    setIsSubmitting(true);
    try {
      await createTransactionAction({
        title: title.trim(),
        amount: numericAmount,
        type,
        categoryId: effectiveCategoryId,
        date,
        note: note.trim() || undefined,
      });

      showToast('Операция добавлена');
      setTitle('');
      setAmount('');
      setNote('');
      setOpen(false);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button className="gap-2 cursor-pointer" />}>
        <Plus className="h-4 w-4" />
        Новая операция
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Добавить транзакцию</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Тип операции</Label>
              <Select
                value={type}
                onValueChange={(val) => {
                  if (val === 'expense' || val === 'income') setType(val);
                }}
              >
                <SelectTrigger className="w-full cursor-pointer">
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
              <Label htmlFor="tx-amount">Сумма (₽)</Label>
              <Input
                id="tx-amount"
                type="number"
                min="1"
                step="any"
                required
                placeholder="1500"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tx-title">Название</Label>
            <Input
              ref={titleInputRef}
              id="tx-title"
              required
              placeholder="Например, Продукты в супермаркете"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Категория</Label>
              <Select
                value={effectiveCategoryId}
                onValueChange={(val) => {
                  if (val) setCategoryId(val);
                }}
              >
                <SelectTrigger className="w-full cursor-pointer">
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
              <Label htmlFor="tx-date">Дата</Label>
              <Input
                id="tx-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tx-note">Заметка (необязательно)</Label>
            <Input
              id="tx-note"
              placeholder="Комментарий к операции..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
              className="cursor-pointer border border-zinc-300 bg-zinc-100 text-zinc-900 hover:bg-zinc-200 transition-colors"
            >
              Отмена
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="cursor-pointer hover:bg-zinc-800 transition-colors"
            >
              {isSubmitting ? 'Сохранение...' : 'Сохранить'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
