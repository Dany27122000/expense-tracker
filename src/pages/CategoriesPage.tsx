import { useState } from 'react';
import { Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useExpensesDispatch,
  useExpensesState,
} from '@/context/ExpensesContext';
import { expensesApi } from '@/services/expensesApi';
import type { Category } from '@/types/expense';

function CategoryLimitRow({ category }: { category: Category }) {
  const dispatch = useExpensesDispatch();
  const [limitInput, setLimitInput] = useState(String(category.monthlyLimit));
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const numericLimit = Number(limitInput);
  const isChanged =
    !Number.isNaN(numericLimit) &&
    numericLimit >= 0 &&
    numericLimit !== category.monthlyLimit;

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isChanged) return;

    setIsSaving(true);
    try {
      const res = await expensesApi.updateCategoryLimit(
        category.id,
        numericLimit
      );
      dispatch({ type: 'UPDATE_CATEGORY_LIMIT', payload: res });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2000);
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border bg-white"
    >
      <div className="flex items-center gap-3">
        <span
          className="h-3.5 w-3.5 rounded-full shrink-0"
          style={{ backgroundColor: category.color }}
        />
        <div>
          <div className="font-medium">{category.name}</div>
          <div className="text-xs text-zinc-500">
            {category.monthlyLimit > 0
              ? `Текущий лимит: ${category.monthlyLimit.toLocaleString('ru-RU')} ₽ / мес`
              : 'Лимит не установлен (0 ₽)'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Label htmlFor={`limit-${category.id}`} className="sr-only">
          Месячный лимит
        </Label>
        <Input
          id={`limit-${category.id}`}
          type="number"
          min="0"
          step="500"
          value={limitInput}
          onChange={(e) => setLimitInput(e.target.value)}
          className="w-36"
        />
        <Button
          type="submit"
          size="sm"
          disabled={!isChanged || isSaving}
          className="min-w-28"
        >
          {isSaving ? (
            'Сохранение...'
          ) : savedNotice ? (
            <span className="flex items-center gap-1">
              <Check className="h-4 w-4" /> Сохранено
            </span>
          ) : (
            'Сохранить'
          )}
        </Button>
      </div>
    </form>
  );
}

export function CategoriesPage() {
  const { categories, isLoading, error } = useExpensesState();

  if (isLoading) {
    return <div className="text-zinc-500 py-8">Загрузка категорий...</div>;
  }

  if (error) {
    return <div className="text-rose-600 py-8">Ошибка: {error}</div>;
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Категории и лимиты
        </h1>
        <p className="text-sm text-zinc-500">
          Укажите месячный бюджет для расходных категорий (0 ₽ — отключить
          контроль лимита)
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Бюджет по категориям</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {categories.map((category) => (
            <CategoryLimitRow key={category.id} category={category} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
