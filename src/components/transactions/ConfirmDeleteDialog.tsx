'use client';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import type { Transaction } from '@/types/expense';
import { formatCurrency } from '@/utils/finance';

interface Props {
  transaction: Transaction | null;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export function ConfirmDeleteDialog({
  transaction,
  isDeleting,
  onClose,
  onConfirm,
}: Props) {
  return (
    <Dialog
      open={Boolean(transaction)}
      onOpenChange={(open) => {
        if (!open && !isDeleting) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="space-y-2">
          <DialogTitle className="text-zinc-950">Удалить операцию?</DialogTitle>
          <DialogDescription className="space-y-1.5 text-sm leading-relaxed text-zinc-900">
            <span className="block">
              Вы действительно хотите удалить операцию{' '}
              <span className="font-semibold text-zinc-950">
                «{transaction?.title}»
              </span>{' '}
              на сумму{' '}
              <span className="font-semibold text-zinc-950">
                {transaction ? formatCurrency(transaction.amount) : ''}
              </span>
              ?
            </span>
            <span className="block text-xs font-medium text-zinc-800">
              Это действие нельзя отменить.
            </span>
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex flex-row justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="secondary"
            disabled={isDeleting}
            onClick={onClose}
            className="cursor-pointer border border-zinc-300 bg-zinc-100 text-zinc-900 hover:bg-zinc-200 transition-colors"
          >
            Отмена
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={isDeleting}
            onClick={onConfirm}
            className="cursor-pointer bg-rose-600 text-white hover:bg-rose-700 transition-colors"
          >
            {isDeleting ? 'Удаление...' : 'Удалить'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
