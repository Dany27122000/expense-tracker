import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

export function TransactionsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Транзакции</h1>
      <p className="text-zinc-500">
        Здесь будет таблица расходов с фильтрами в URL.
      </p>
      {/* Тестовая ссылка для проверки динамического маршрута :id */}
      <Link to="/transactions/demo-1">
        <Button variant="outline">Открыть тестовую транзакцию #demo-1</Button>
      </Link>
    </div>
  );
}
