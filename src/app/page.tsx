import { Suspense } from 'react';
import { DashboardClientView } from '@/components/dashboard/DashboardClientView';
import { prisma } from '@/lib/prisma';
import { requireCurrentUser } from '@/lib/session';
import type { Transaction, TransactionType } from '@/types/expense';

async function DashboardContent() {
  const user = await requireCurrentUser();

  const [rawTransactions, categories] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId: user.id },
      orderBy: { date: 'desc' },
    }),
    prisma.category.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const transactions: Transaction[] = rawTransactions.map((tx) => ({
    ...tx,
    type: tx.type as TransactionType,
  }));

  return (
    <DashboardClientView transactions={transactions} categories={categories} />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="py-8 text-zinc-500">Загрузка финансовых данных...</div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
