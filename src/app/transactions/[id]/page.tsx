import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { TransactionDetailsClientView } from '@/components/transactions/TransactionDetailsClientView';
import { prisma } from '@/lib/prisma';
import { requireCurrentUser } from '@/lib/session';
import type { TransactionType } from '@/types/expense';

interface Props {
  params: Promise<{ id: string }>;
}

async function TransactionDetailsContent({ params }: Props) {
  const [{ id }, user] = await Promise.all([params, requireCurrentUser()]);

  const [rawTransaction, categories] = await Promise.all([
    prisma.transaction.findFirst({ where: { id, userId: user.id } }),
    prisma.category.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  if (!rawTransaction) {
    notFound();
  }

  const transaction = {
    ...rawTransaction,
    type: rawTransaction.type as TransactionType,
  };

  return (
    <TransactionDetailsClientView
      transaction={transaction}
      categories={categories}
    />
  );
}

export default function TransactionDetailsPage({ params }: Props) {
  return (
    <Suspense
      fallback={<div className="py-8 text-zinc-500">Загрузка операции...</div>}
    >
      <TransactionDetailsContent params={params} />
    </Suspense>
  );
}
