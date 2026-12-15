import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from '@/store/expensesApiSlice';
import { useToastStore } from '@/store/useToastStore';
import type { Category } from '@/types/expense';

const COLOR_PRESETS = [
  '#10b981',
  '#3b82f6',
  '#f59e0b',
  '#8b5cf6',
  '#ef4444',
  '#ec4899',
  '#06b6d4',
  '#64748b',
];

interface FormProps {
  categoryToEdit?: Category | null;
  onClose: () => void;
  onSavingChange: (saving: boolean) => void;
}

function CategoryFormContent({
  categoryToEdit,
  onClose,
  onSavingChange,
}: FormProps) {
  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const showToast = useToastStore((state) => state.showToast);

  const [name, setName] = useState(categoryToEdit?.name ?? '');
  const [monthlyLimit, setMonthlyLimit] = useState(
    categoryToEdit ? String(categoryToEdit.monthlyLimit) : '0'
  );
  const [color, setColor] = useState(categoryToEdit?.color ?? COLOR_PRESETS[0]);
  const [isSaving, setIsSaving] = useState(false);

  const nameInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => nameInputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, []);

  const numericLimit = Number(monthlyLimit);
  const isValid =
    name.trim().length > 0 && !Number.isNaN(numericLimit) && numericLimit >= 0;

  const hasChanges =
    !categoryToEdit ||
    name.trim() !== categoryToEdit.name ||
    numericLimit !== categoryToEdit.monthlyLimit ||
    color !== categoryToEdit.color;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!isValid || !hasChanges) return;

    setIsSaving(true);
    onSavingChange(true);
    try {
      if (categoryToEdit) {
        await updateCategory({
          id: categoryToEdit.id,
          name: name.trim(),
          monthlyLimit: numericLimit,
          color,
        }).unwrap();
        showToast('Категория обновлена');
      } else {
        await createCategory({
          name: name.trim(),
          monthlyLimit: numericLimit,
          color,
        }).unwrap();
        showToast('Категория создана');
      }
      onClose();
    } finally {
      setIsSaving(false);
      onSavingChange(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 mt-2">
      <div className="space-y-1.5">
        <Label htmlFor="cat-name">Название</Label>
        <Input
          ref={nameInputRef}
          id="cat-name"
          required
          placeholder="Например, Здоровье и аптека"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="cat-limit">Месячный лимит (₽)</Label>
        <Input
          id="cat-limit"
          type="number"
          min="0"
          step="500"
          required
          value={monthlyLimit}
          onChange={(e) => setMonthlyLimit(e.target.value)}
        />
        <p className="text-xs text-zinc-500">
          Укажите 0, если контроль лимита для этой категории не нужен.
        </p>
      </div>

      <div className="space-y-2">
        <Label>Цвет индикатора</Label>
        <div className="flex flex-wrap gap-2">
          {COLOR_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setColor(preset)}
              aria-label={`Выбрать цвет ${preset}`}
              className={`h-7 w-7 rounded-full cursor-pointer transition-transform ${
                color === preset
                  ? 'ring-2 ring-offset-2 ring-zinc-900 scale-110'
                  : 'hover:scale-105'
              }`}
              style={{ backgroundColor: preset }}
            />
          ))}
        </div>
      </div>

      <DialogFooter className="flex flex-row justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="secondary"
          disabled={isSaving}
          onClick={onClose}
          className="cursor-pointer border border-zinc-300 bg-zinc-100 text-zinc-900 hover:bg-zinc-200 transition-colors"
        >
          Отмена
        </Button>
        <Button
          type="submit"
          disabled={!isValid || !hasChanges || isSaving}
          className="cursor-pointer hover:bg-zinc-800 disabled:cursor-not-allowed transition-colors"
        >
          {isSaving ? 'Сохранение...' : 'Сохранить'}
        </Button>
      </DialogFooter>
    </form>
  );
}

interface Props {
  open: boolean;
  categoryToEdit?: Category | null;
  onClose: () => void;
}

export function CategoryFormDialog({ open, categoryToEdit, onClose }: Props) {
  const [isSaving, setIsSaving] = useState(false);

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen && !isSaving) onClose();
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-zinc-950">
            {categoryToEdit ? 'Редактировать категорию' : 'Новая категория'}
          </DialogTitle>
        </DialogHeader>

        <CategoryFormContent
          key={`${categoryToEdit?.id ?? 'new'}-${open}`}
          categoryToEdit={categoryToEdit}
          onClose={onClose}
          onSavingChange={setIsSaving}
        />
      </DialogContent>
    </Dialog>
  );
}
