'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireCurrentUser } from '@/lib/session';
import type { TransactionType } from '@/types/expense';

export async function createTransactionAction(data: {
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
  note?: string;
}) {
  const user = await requireCurrentUser();

  const category = await prisma.category.findFirst({
    where: { id: data.categoryId, userId: user.id },
  });
  if (!category) throw new Error('Категория не найдена');

  await prisma.transaction.create({
    data: {
      title: data.title,
      amount: data.amount,
      type: data.type,
      categoryId: data.categoryId,
      date: data.date,
      note: data.note ?? null,
      userId: user.id,
    },
  });

  revalidatePath('/');
  revalidatePath('/transactions');
  revalidatePath('/categories');
}

export async function updateTransactionAction(data: {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  date: string;
  note?: string;
}) {
  const user = await requireCurrentUser();

  await prisma.transaction.updateMany({
    where: { id: data.id, userId: user.id },
    data: {
      title: data.title,
      amount: data.amount,
      type: data.type,
      categoryId: data.categoryId,
      date: data.date,
      note: data.note ?? null,
    },
  });

  revalidatePath('/');
  revalidatePath('/transactions');
  revalidatePath(`/transactions/${data.id}`);
}

export async function deleteTransactionAction(id: string) {
  const user = await requireCurrentUser();

  await prisma.transaction.deleteMany({
    where: { id, userId: user.id },
  });

  revalidatePath('/');
  revalidatePath('/transactions');
  revalidatePath('/categories');
}

export async function createCategoryAction(data: {
  name: string;
  monthlyLimit: number;
  color: string;
}) {
  const user = await requireCurrentUser();

  await prisma.category.create({
    data: {
      name: data.name,
      monthlyLimit: data.monthlyLimit,
      color: data.color,
      userId: user.id,
    },
  });

  revalidatePath('/');
  revalidatePath('/transactions');
  revalidatePath('/categories');
}

export async function updateCategoryAction(data: {
  id: string;
  name: string;
  monthlyLimit: number;
  color: string;
}) {
  const user = await requireCurrentUser();

  await prisma.category.updateMany({
    where: { id: data.id, userId: user.id },
    data: {
      name: data.name,
      monthlyLimit: data.monthlyLimit,
      color: data.color,
    },
  });

  revalidatePath('/');
  revalidatePath('/transactions');
  revalidatePath('/categories');
}

export async function deleteCategoryAction(id: string) {
  const user = await requireCurrentUser();

  await prisma.category.deleteMany({
    where: { id, userId: user.id },
  });

  revalidatePath('/');
  revalidatePath('/transactions');
  revalidatePath('/categories');
}
