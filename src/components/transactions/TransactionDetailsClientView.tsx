'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { deleteTransactionAction } from '@/actions/expenses';
import { ConfirmDeleteDialog } from '@/components/transactions/ConfirmDeleteDialog';
import { EditTransactionForm } from '@/components/transactions/EditTransactionForm';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToastStore } from '@/store/useToastStore';
import type { Category, Transaction } from '@/types/expense';

interface Props {
  transaction: Transaction;
  categories: Category[];
}

export function TransactionDetailsClientView({
  transaction,
  categories,
}: Props) {
  const showToast = useToastStore((state) => state.showToast);
  const router = useRouter();

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      await deleteTransactionAction(transaction.id);
      showToast('Операция удалена');
      router.replace('/transactions');
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/transactions">
          <Button variant="ghost" className="gap-2 cursor-pointer">
            <ArrowLeft className="h-4 w-4" />
            Назад к списку
          </Button>
        </Link>

        <Button
          variant="destructive"
          size="sm"
          className="gap-2 cursor-pointer bg-rose-600 text-white hover:bg-rose-700 transition-colors"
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
