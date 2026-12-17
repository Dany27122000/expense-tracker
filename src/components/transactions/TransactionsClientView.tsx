'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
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
import type { Category, Transaction } from '@/types/expense';
import { buildMonthOptions, filterTransactions } from '@/utils/finance';

interface Props {
  transactions: Transaction[];
  categories: Category[];
}

export function TransactionsClientView({ transactions, categories }: Props) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const urlQuery = searchParams.get('q') ?? '';
  const monthFilter = searchParams.get('month') ?? 'all';
  const categoryFilter = searchParams.get('category') ?? 'all';
  const typeParam = searchParams.get('type');
  const typeFilter =
    typeParam === 'expense' || typeParam === 'income' ? typeParam : 'all';

  const [searchInput, setSearchInput] = useState(urlQuery);
  const debouncedSearch = useDebounce(searchInput, 300);

  const monthOptions = buildMonthOptions(transactions);

  useEffect(() => {
    const next = new URLSearchParams(searchParams.toString());
    if (debouncedSearch.trim()) {
      next.set('q', debouncedSearch.trim());
    } else {
      next.delete('q');
    }
    const queryString = next.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname);
  }, [debouncedSearch, pathname, router, searchParams]);

  function handleFilterChange(
    key: 'category' | 'type' | 'month',
    value: string
  ) {
    const next = new URLSearchParams(searchParams.toString());
    if (value === 'all') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    const queryString = next.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname);
  }

  function handleResetFilters() {
    setSearchInput('');
    router.replace(pathname);
  }

  const filteredTransactions = filterTransactions(transactions, {
    query: debouncedSearch,
    month: monthFilter,
    categoryId: categoryFilter,
    type: typeFilter,
  });

  const hasActiveFilters =
    Boolean(urlQuery) ||
    monthFilter !== 'all' ||
    categoryFilter !== 'all' ||
    typeFilter !== 'all';

  const selectedMonthLabel =
    monthFilter === 'all'
      ? 'Все месяцы'
      : (monthOptions.find((m) => m.value === monthFilter)?.label ??
        monthFilter);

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
        <AddTransactionDialog categories={categories} />
      </div>

      <div className="flex flex-col sm:flex-row flex-wrap gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Поиск по названию или заметке..."
            className="pl-9 bg-white"
          />
        </div>

        <Select
          value={monthFilter}
          onValueChange={(val) => {
            if (val) handleFilterChange('month', val);
          }}
        >
          <SelectTrigger className="w-full sm:w-48 bg-white cursor-pointer">
            <SelectValue>{selectedMonthLabel}</SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all" className="cursor-pointer">
              Все месяцы
            </SelectItem>
            {monthOptions.map((opt) => (
              <SelectItem
                key={opt.value}
                value={opt.value}
                className="cursor-pointer"
              >
                {opt.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={typeFilter}
          onValueChange={(val) => {
            if (val) handleFilterChange('type', val);
          }}
        >
          <SelectTrigger className="w-full sm:w-40 bg-white cursor-pointer">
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
          <SelectTrigger className="w-full sm:w-48 bg-white cursor-pointer">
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
