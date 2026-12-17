import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import type { CategorySpending } from '@/utils/finance';
import { formatCurrency } from '@/utils/finance';

interface Props {
  items: CategorySpending[];
  monthLabel: string;
}

export function CategoryLimitsCard({ items, monthLabel }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          Лимиты по категориям ({monthLabel})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {items.length === 0 ? (
          <p className="text-sm text-zinc-500">
            Лимиты для категорий не заданы.
          </p>
        ) : (
          items.map(({ category, spent, percentage, isOverLimit }) => (
            <div key={category.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <span>{category.name}</span>
                  {isOverLimit && (
                    <Badge variant="destructive" className="text-xs">
                      Превышен ({formatCurrency(spent - category.monthlyLimit)})
                    </Badge>
                  )}
                </div>
                <span className="text-zinc-600">
                  {formatCurrency(spent)} /{' '}
                  {formatCurrency(category.monthlyLimit)}
                </span>
              </div>

              <Progress
                value={percentage}
                className={isOverLimit ? '[&>div]:bg-rose-600' : ''}
              />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
