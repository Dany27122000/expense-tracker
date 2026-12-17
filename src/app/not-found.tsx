import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-zinc-500">Запрашиваемая страница не найдена.</p>
      <Link href="/">
        <Button className="cursor-pointer">Вернуться на дашборд</Button>
      </Link>
    </div>
  );
}
