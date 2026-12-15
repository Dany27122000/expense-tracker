import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { RotateCcw, Search } from 'lucide-react';
import { AddTransactionDialog } from '@/components/dashboard/AddTransactionDialog';
import { TransactionTable } from '@/components/transactions/TransactionTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDebounce } from '@/hooks/useDebounce';
import { useGetInitialDataQuery } from '@/store/expensesApiSlice';
import { filterTransactions } from '@/utils/finance';

export function TransactionsPage() {
  const { data, isLoading, error } = useGetInitialDataQuery();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = searchParams.get('q') ?? '';
  const categoryFilter = searchParams.get('category') ?? 'all';
  const typeParam = searchParams.get('type');
  const typeFilter =
    typeParam === 'expense' || typeParam === 'income' ? typeParam : 'all';

  const [searchInput, setSearchInput] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchInput, 300);

  useEffect(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (debouncedSearch.trim()) {
          next.set('q', debouncedSearch.trim());
        } else {
          next.delete('q');
        }
        return next;
      },
      { replace: true }
    );
  }, [debouncedSearch, setSearchParams]);

  function handleFilterChange(key: 'category' | 'type', value: string) {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === 'all') {
          next.delete(key);
        } else {
          next.set(key, value);
        }
        return next;
      },
      { replace: true }
    );
  }

  function handleResetFilters() {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  }

  if (isLoading) {
    return <div className="text-zinc-500 py-8">Загрузка операций...</div>;
  }

  if (error) {
    return <div className="text-rose-600 py-8">Ошибка: {String(error)}</div>;
  }

  const transactions = data?.transactions ?? [];
  const categories = data?.categories ?? [];

  const filteredTransactions = filterTransactions(transactions, {
    query: debouncedSearch,
    categoryId: categoryFilter,
    type: typeFilter,
  });

  const hasActiveFilters =
    Boolean(urlQuery) || categoryFilter !== 'all' || typeFilter !== 'all';

  const selectedCategoryLabel =
    categoryFilter === 'all'
      ? 'Все категории'
      : (categories.find((c) => c.id === categoryFilter)?.name ??
        'Все категории');

  const selectedTypeLabel =
    typeFilter === 'all'
      ? 'Все типы'
      : typeFilter === 'expense'
        ? 'Расходы'
        : 'Доходы';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Транзакции</h1>
          <p className="text-sm text-zinc-500">
            Найдено операций: {filteredTransactions.length}
          </p>
        </div>
        <AddTransactionDialog />
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Поиск по названию или заметке..."
            className="pl-9 bg-white"
          />
        </div>

        <Select
          value={typeFilter}
          onValueChange={(val) => {
            if (val) handleFilterChange('type', val);
          }}
        >
          <SelectTrigger className="w-full sm:w-44 bg-white cursor-pointer">
            <SelectValue>{selectedTypeLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="cursor-pointer">
              Все типы
            </SelectItem>
            <SelectItem value="expense" className="cursor-pointer">
              Расходы
            </SelectItem>
            <SelectItem value="income" className="cursor-pointer">
              Доходы
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={categoryFilter}
          onValueChange={(val) => {
            if (val) handleFilterChange('category', val);
          }}
        >
          <SelectTrigger className="w-full sm:w-52 bg-white cursor-pointer">
            <SelectValue>{selectedCategoryLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="cursor-pointer">
              Все категории
            </SelectItem>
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

        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            onClick={handleResetFilters}
            className="gap-2 bg-white cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            Сбросить
          </Button>
        )}
      </div>

      <TransactionTable
        transactions={filteredTransactions}
        categories={categories}
      />
    </div>
  );
}
