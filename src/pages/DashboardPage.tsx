import { Link } from 'react-router';
import { AddTransactionDialog } from '@/components/dashboard/AddTransactionDialog';
import { CategoryLimitsCard } from '@/components/dashboard/CategoryLimitsCard';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useGetInitialDataQuery } from '@/store/expensesApiSlice';
import {
  calculateCategorySpending,
  calculateTotals,
  formatCurrency,
  formatDate,
} from '@/utils/finance';

export function DashboardPage() {
  const { data, isLoading, error } = useGetInitialDataQuery();

  if (isLoading) {
    return (
      <div className="text-zinc-500 py-8">Загрузка финансовых данных...</div>
    );
  }

  if (error) {
    return <div className="text-rose-600 py-8">Ошибка: {String(error)}</div>;
  }

  const transactions = data?.transactions ?? [];
  const categories = data?.categories ?? [];

  const currentMonthPrefix = new Date().toISOString().slice(0, 7);
  const totals = calculateTotals(transactions);
  const categorySpending = calculateCategorySpending(
    transactions,
    categories,
    currentMonthPrefix
  );

  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  const categoriesMap = new Map(categories.map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Дашборд</h1>
          <p className="text-sm text-zinc-500">
            Обзор баланса, лимитов и последних операций
          </p>
        </div>
        <AddTransactionDialog />
      </div>

      <SummaryCards totals={totals} />

      <div className="grid gap-6 lg:grid-cols-2">
        <CategoryLimitsCard
          items={categorySpending}
          monthLabel={currentMonthPrefix}
        />

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Последние операции</CardTitle>
            <Link to="/transactions">
              <Button variant="ghost" size="sm" className="cursor-pointer">
                Все операции
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {recentTransactions.length === 0 ? (
              <p className="text-sm text-zinc-500">Операций пока нет.</p>
            ) : (
              recentTransactions.map((tx) => {
                const category = categoriesMap.get(tx.categoryId);
                return (
                  <Link
                    key={tx.id}
                    to={`/transactions/${tx.id}`}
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
