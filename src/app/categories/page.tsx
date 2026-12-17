import { Suspense } from 'react';
import { CategoriesClientView } from '@/components/categories/CategoriesClientView';
import { prisma } from '@/lib/prisma';
import { requireCurrentUser } from '@/lib/session';

async function CategoriesContent() {
  const user = await requireCurrentUser();

  const [categories, usedGroups] = await Promise.all([
    prisma.category.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { userId: user.id },
    }),
  ]);

  const usedCategoryIds = usedGroups.map((g) => g.categoryId);

  return (
    <CategoriesClientView
      categories={categories}
      usedCategoryIds={usedCategoryIds}
    />
  );
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={<div className="py-8 text-zinc-500">Загрузка категорий...</div>}
    >
      <CategoriesContent />
    </Suspense>
  );
}
