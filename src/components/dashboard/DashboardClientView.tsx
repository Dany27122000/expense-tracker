'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calendar } from 'lucide-react';
import { AddTransactionDialog } from '@/components/dashboard/AddTransactionDialog';
import { CategoryLimitsCard } from '@/components/dashboard/CategoryLimitsCard';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { Category, Transaction } from '@/types/expense';
import {
  buildMonthOptions,
  calculateCategorySpending,
  calculateTotals,
  formatCurrency,
  formatDate,
} from '@/utils/finance';

interface Props {
  transactions: Transaction[];
  categories: Category[];
}

export function DashboardClientView({ transactions, categories }: Props) {
  const monthOptions = buildMonthOptions(transactions);
  const currentMonthDefault =
    monthOptions[0]?.value ?? new Date().toISOString().slice(0, 7);

  const [selectedMonth, setSelectedMonth] =
    useState<string>(currentMonthDefault);

  const isAllTime = selectedMonth === 'all';
  const periodTransactions = isAllTime
    ? transactions
    : transactions.filter((tx) => tx.date.startsWith(selectedMonth));

  const totals = calculateTotals(periodTransactions);
  const categorySpending = calculateCategorySpending(
    transactions,
    categories,
    isAllTime ? undefined : selectedMonth
  );

  const recentTransactions = periodTransactions.slice(0, 5);
  const categoriesMap = new Map(categories.map((c) => [c.id, c]));

  const selectedMonthLabel = isAllTime
    ? 'За всё время'
    : (monthOptions.find((m) => m.value === selectedMonth)?.label ??
      selectedMonth);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Дашборд</h1>
          <p className="text-sm text-zinc-500">
            Обзор баланса, лимитов и последних операций
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-zinc-500" />
            <Select
              value={selectedMonth}
              onValueChange={(val) => {
                if (val) setSelectedMonth(val);
              }}
            >
              <SelectTrigger className="w-48 bg-white cursor-pointer">
                <SelectValue>{selectedMonthLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all" className="cursor-pointer">
                  За всё время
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
          </div>

          <AddTransactionDialog categories={categories} />
        </div>
      </div>

      <SummaryCards totals={totals} />

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryLimitsCard
          items={categorySpending}
          monthLabel={selectedMonthLabel}
        />

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">
              Операции ({selectedMonthLabel})
            </CardTitle>
            <Link
              href={
                isAllTime
                  ? '/transactions'
                  : `/transactions?month=${selectedMonth}`
              }
            >
              <Button variant="ghost" size="sm" className="cursor-pointer">
                Все операции
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTransactions.length === 0 ? (
              <p className="text-sm text-zinc-500">
                За выбранный период операций нет.
              </p>
            ) : (
              recentTransactions.map((tx) => {
                const category = categoriesMap.get(tx.categoryId);
                return (
                  <Link
                    key={tx.id}
                    href={`/transactions/${tx.id}`}
                    className="flex items-center justify-between p-2.5 rounded-lg border hover:bg-zinc-50 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="font-medium text-sm">{tx.title}</div>
                      <div className="flex items-center gap-2 text-xs text-zinc-500">
                        <span>{formatDate(tx.date)}</span>
                        {category && (
                          <Badge variant="secondary" className="text-xs">
                            {category.name}
                          </Badge>
                        )}
                      </div>
                    </div>
                    <div
                      className={`font-semibold text-sm ${
                        tx.type === 'income'
                          ? 'text-emerald-600'
                          : 'text-zinc-900'
                      }`}
                    >
                      {tx.type === 'income' ? '+' : '-'}
                      {formatCurrency(tx.amount)}
                    </div>
                  </Link>
                );
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
