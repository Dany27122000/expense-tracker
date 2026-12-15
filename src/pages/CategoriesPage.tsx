import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { CategoryFormDialog } from '@/components/categories/CategoryFormDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useDeleteCategoryMutation,
  useGetInitialDataQuery,
} from '@/store/expensesApiSlice';
import { useToastStore } from '@/store/useToastStore';
import type { Category } from '@/types/expense';
import { formatCurrency } from '@/utils/finance';

export function CategoriesPage() {
  const { data, isLoading, error } = useGetInitialDataQuery();
  const [deleteCategory, { isLoading: isDeleting }] =
    useDeleteCategoryMutation();
  const showToast = useToastStore((state) => state.showToast);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);
  const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(
    null
  );

  if (isLoading) {
    return <div className="text-zinc-500 py-8">Загрузка категорий...</div>;
  }

  if (error) {
    return <div className="text-rose-600 py-8">Ошибка: {String(error)}</div>;
  }

  const categories = data?.categories ?? [];
  const transactions = data?.transactions ?? [];
  const usedCategoryIds = new Set(transactions.map((tx) => tx.categoryId));

  async function handleConfirmDelete() {
    if (!categoryToDelete) return;
    await deleteCategory(categoryToDelete.id).unwrap();
    showToast('Категория удалена');
    setCategoryToDelete(null);
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Категории и лимиты
          </h1>
          <p className="text-sm text-zinc-500">
            Управление категориями операций и месячными лимитами бюджета
          </p>
        </div>

        <Button
          onClick={() => setIsCreateOpen(true)}
          className="gap-2 cursor-pointer hover:bg-zinc-800 transition-colors"
        >
          <Plus className="h-4 w-4" />
          Новая категория
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            Список категорий ({categories.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {categories.map((category) => {
            const hasTransactions = usedCategoryIds.has(category.id);

            return (
              <div
                key={category.id}
                className="flex items-center justify-between gap-4 p-4 rounded-lg border bg-white hover:bg-zinc-50/70 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="h-3.5 w-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: category.color }}
                  />
                  <div>
                    <div className="font-medium select-text">
                      {category.name}
                    </div>
                    <div className="text-xs text-zinc-500">
                      {category.monthlyLimit > 0
                        ? `Месячный лимит: ${formatCurrency(category.monthlyLimit)}`
                        : 'Без ограничения лимита'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setCategoryToEdit(category)}
                    aria-label="Редактировать категорию"
                    className="cursor-pointer text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 transition-colors"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    disabled={hasTransactions}
                    title={
                      hasTransactions
                        ? 'Нельзя удалить категорию, в которой есть транзакции'
                        : 'Удалить категорию'
                    }
                    onClick={() => setCategoryToDelete(category)}
                    aria-label="Удалить категорию"
                    className="cursor-pointer text-zinc-500 hover:bg-rose-100/80 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40 transition-colors"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>

      <CategoryFormDialog
        open={isCreateOpen || Boolean(categoryToEdit)}
        categoryToEdit={categoryToEdit}
        onClose={() => {
          setIsCreateOpen(false);
          setCategoryToEdit(null);
        }}
      />

      <Dialog
        open={Boolean(categoryToDelete)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setCategoryToDelete(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="space-y-2">
            <DialogTitle className="text-zinc-950">
              Удалить категорию?
            </DialogTitle>
            <DialogDescription className="space-y-1.5 text-sm leading-relaxed text-zinc-900">
              <span className="block">
                Вы действительно хотите удалить категорию{' '}
                <span className="font-semibold text-zinc-950">
                  «{categoryToDelete?.name}»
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
              onClick={() => setCategoryToDelete(null)}
              className="cursor-pointer border border-zinc-300 bg-zinc-100 text-zinc-900 hover:bg-zinc-200 transition-colors"
            >
              Отмена
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleConfirmDelete}
              className="cursor-pointer bg-rose-600 text-white hover:bg-rose-700 transition-colors"
            >
              {isDeleting ? 'Удаление...' : 'Удалить'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
