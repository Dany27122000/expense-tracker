'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Pencil, Trash2 } from 'lucide-react';
import { deleteTransactionAction } from '@/actions/expenses';
import { ConfirmDeleteDialog } from '@/components/transactions/ConfirmDeleteDialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useToastStore } from '@/store/useToastStore';
import type { Category, Transaction } from '@/types/expense';
import { formatCurrency, formatDate } from '@/utils/finance';

interface Props {
  transactions: Transaction[];
  categories: Category[];
}

export function TransactionTable({ transactions, categories }: Props) {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);

  const [transactionToDelete, setTransactionToDelete] =
    useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const categoriesMap = new Map(categories.map((c) => [c.id, c]));

  async function handleConfirmDelete() {
    if (!transactionToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTransactionAction(transactionToDelete.id);
      showToast('Операция удалена');
      setTransactionToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  }

  if (transactions.length === 0) {
    return (
      <div className="rounded-lg border bg-white p-12 text-center text-zinc-500">
        По выбранным фильтрам операций не найдено.
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border bg-white overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Дата</TableHead>
              <TableHead>Название</TableHead>
              <TableHead>Категория</TableHead>
              <TableHead className="text-right">Сумма</TableHead>
              <TableHead className="w-24 text-right">Действия</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx) => {
              const category = categoriesMap.get(tx.categoryId);
              return (
                <TableRow key={tx.id} className="hover:bg-zinc-50/80">
                  <TableCell className="text-zinc-500 whitespace-nowrap select-text">
                    {formatDate(tx.date)}
                  </TableCell>
                  <TableCell className="select-text">
                    <div className="font-medium">{tx.title}</div>
                    {tx.note && (
                      <div className="text-xs text-zinc-500 line-clamp-1">
                        {tx.note}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {category && (
                      <Badge variant="secondary" className="gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: category.color }}
                        />
                        {category.name}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell
                    className={`text-right font-semibold whitespace-nowrap select-text ${
                      tx.type === 'income'
                        ? 'text-emerald-600'
                        : 'text-zinc-900'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex items-center justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => router.push(`/transactions/${tx.id}`)}
                        aria-label="Редактировать операцию"
                        className="cursor-pointer text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 transition-colors"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => setTransactionToDelete(tx)}
                        aria-label="Удалить операцию"
                        className="cursor-pointer text-zinc-500 hover:bg-rose-100/80 hover:text-rose-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      <ConfirmDeleteDialog
        transaction={transactionToDelete}
        isDeleting={isDeleting}
        onClose={() => setTransactionToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
