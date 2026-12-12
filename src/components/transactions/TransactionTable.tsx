import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { useExpensesDispatch } from '@/context/ExpensesContext';
import { expensesApi } from '@/services/expensesApi';
import type { Category, Transaction } from '@/types/expense';
import { formatCurrency, formatDate } from '@/utils/finance';

interface Props {
  transactions: Transaction[];
  categories: Category[];
}

export function TransactionTable({ transactions, categories }: Props) {
  const navigate = useNavigate();
  const dispatch = useExpensesDispatch();

  const [transactionToDelete, setTransactionToDelete] =
    useState<Transaction | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const categoriesMap = new Map(categories.map((c) => [c.id, c]));

  async function handleConfirmDelete() {
    if (!transactionToDelete) return;

    setIsDeleting(true);
    try {
      await expensesApi.deleteTransaction(transactionToDelete.id);
      dispatch({
        type: 'DELETE_TRANSACTION',
        payload: transactionToDelete.id,
      });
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
              <TableHead className="w-12" />
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((tx) => {
              const category = categoriesMap.get(tx.categoryId);
              return (
                <TableRow
                  key={tx.id}
                  onClick={() => navigate(`/transactions/${tx.id}`)}
                  className="cursor-pointer hover:bg-zinc-50"
                >
                  <TableCell className="text-zinc-500 whitespace-nowrap">
                    {formatDate(tx.date)}
                  </TableCell>
                  <TableCell>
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
                    className={`text-right font-semibold whitespace-nowrap ${
                      tx.type === 'income'
                        ? 'text-emerald-600'
                        : 'text-zinc-900'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount)}
                  </TableCell>
                  <TableCell>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTransactionToDelete(tx);
                      }}
                      aria-label="Удалить операцию"
                    >
                      <Trash2 className="h-4 w-4 text-zinc-400 hover:text-rose-600" />
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Диалог подтверждения удаления */}
      <Dialog
        open={Boolean(transactionToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setTransactionToDelete(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Удалить операцию?</DialogTitle>
            <DialogDescription>
              Вы действительно хотите удалить операцию «
              {transactionToDelete?.title}» на сумму{' '}
              {transactionToDelete
                ? formatCurrency(transactionToDelete.amount)
                : ''}
              ? Это действие нельзя отменить.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setTransactionToDelete(null)}
            >
              Отмена
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
            >
              {isDeleting ? 'Удаление...' : 'Удалить'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
