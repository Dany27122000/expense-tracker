import { useParams, useNavigate } from 'react-router';
import { Button } from '@/components/ui/button';

export function TransactionDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Транзакция #{id}</h1>
      <p className="text-zinc-500">
        Здесь будет форма редактирования операции.
      </p>
      <Button variant="outline" onClick={() => navigate('/transactions')}>
        Назад к списку
      </Button>
    </div>
  );
}
