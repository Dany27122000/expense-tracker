import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { formatCurrency, type CategorySpendingItem } from '@/utils/finance';

interface Props {
  items: CategorySpendingItem[];
  monthLabel: string;
}

export function CategoryLimitsCard({ items, monthLabel }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">
          Контроль лимитов ({monthLabel})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {items.length === 0 ? (
          <p className="text-sm text-zinc-500">
            Лимиты по категориям пока не заданы.
          </p>
        ) : (
          items.map(({ category, spent, percent, rawPercent, isOverLimit }) => (
            <div key={category.id} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2 font-medium">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  {category.name}
                  {isOverLimit && (
                    <Badge variant="destructive" className="text-xs">
                      Превышен ({rawPercent}%)
                    </Badge>
                  )}
                </div>
                <span className="text-zinc-600">
                  {formatCurrency(spent)} /{' '}
                  {formatCurrency(category.monthlyLimit)}
                </span>
              </div>
              <Progress
                value={percent}
                className={isOverLimit ? '[&>div]:bg-rose-600' : ''}
              />
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
