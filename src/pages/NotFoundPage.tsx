import { Link } from 'react-router';
import { Button } from '@/components/ui/button';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center space-y-4">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-zinc-500">Страница не найдена</p>
      <Link to="/">
        <Button>Вернуться на дашборд</Button>
      </Link>
    </div>
  );
}
