import { ArrowDownRight, ArrowUpRight, Wallet } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { FinanceTotals } from '@/utils/finance';
import { formatCurrency } from '@/utils/finance';

interface Props {
  totals: FinanceTotals;
}

export function SummaryCards({ totals }: Props) {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-zinc-500">
            Текущий баланс
          </CardTitle>
          <Wallet className="h-4 w-4 text-zinc-500" />
        </CardHeader>
        <CardContent>
          <div
            className={`text-2xl font-bold ${
              totals.balance < 0 ? 'text-rose-600' : 'text-zinc-900'
            }`}
          >
            {formatCurrency(totals.balance)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-zinc-500">
            Общий доход
          </CardTitle>
          <ArrowUpRight className="h-4 w-4 text-emerald-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-emerald-600">
            +{formatCurrency(totals.totalIncome)}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-zinc-500">
            Общий расход
          </CardTitle>
          <ArrowDownRight className="h-4 w-4 text-rose-600" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-rose-600">
            -{formatCurrency(totals.totalExpense)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
