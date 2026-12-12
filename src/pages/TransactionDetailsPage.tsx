import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { ConfirmDeleteDialog } from '@/components/transactions/ConfirmDeleteDialog';
import { EditTransactionForm } from '@/components/transactions/EditTransactionForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  useExpensesDispatch,
  useExpensesState,
} from '@/context/ExpensesContext';
import { expensesApi } from '@/services/expensesApi';

export function TransactionDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { transactions, categories, isLoading } = useExpensesState();
  const dispatch = useExpensesDispatch();
  const navigate = useNavigate();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  if (isLoading) {
    return <div className="text-zinc-500 py-8">Загрузка операции...</div>;
  }

  const transaction = transactions.find((tx) => tx.id === id);

  if (!transaction) {
    return (
      <div className="space-y-4 py-8">
        <h1 className="text-xl font-bold">Операция не найдена</h1>
        <p className="text-zinc-500">
          Возможно, она была удалена или указан неверный идентификатор.
        </p>
        <Link to="/transactions">
          <Button variant="outline">Вернуться к списку</Button>
        </Link>
      </div>
    );
  }

  async function handleConfirmDelete() {
    if (!transaction) return;
    setIsDeleting(true);
    try {
      await expensesApi.deleteTransaction(transaction.id);
      dispatch({ type: 'DELETE_TRANSACTION', payload: transaction.id });
      navigate('/transactions', { replace: true });
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/transactions">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Назад к списку
          </Button>
        </Link>

        <Button
          variant="destructive"
          size="sm"
          className="gap-2"
          onClick={() => setIsDeleteDialogOpen(true)}
        >
          <Trash2 className="h-4 w-4" />
          Удалить
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Редактирование операции</CardTitle>
        </CardHeader>
        <CardContent>
          <EditTransactionForm
            key={transaction.id}
            transaction={transaction}
            categories={categories}
          />
        </CardContent>
      </Card>

      <ConfirmDeleteDialog
        transaction={isDeleteDialogOpen ? transaction : null}
        isDeleting={isDeleting}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
