'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { AuthActionResult } from '@/actions/auth';
import { hashPassword } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { AUTH_COOKIE_NAME } from '@/lib/session';

export async function createDemoWalletAction(): Promise<AuthActionResult> {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  const accessCode = `DEMO-${randomNum}`;

  const newUser = await prisma.user.create({
    data: {
      accessCode,
      passwordHash: hashPassword('demo1234'),
      recoveryHash: hashPassword('DEMO-KEY'),
    },
  });

  const [food, transport, cafe, fun, salary] = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Продукты',
        monthlyLimit: 25000,
        color: '#10b981',
        userId: newUser.id,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Транспорт',
        monthlyLimit: 8000,
        color: '#3b82f6',
        userId: newUser.id,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Кафе и рестораны',
        monthlyLimit: 12000,
        color: '#f59e0b',
        userId: newUser.id,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Развлечения',
        monthlyLimit: 10000,
        color: '#8b5cf6',
        userId: newUser.id,
      },
    }),
    prisma.category.create({
      data: {
        name: 'Зарплата',
        monthlyLimit: 0,
        color: '#059669',
        userId: newUser.id,
      },
    }),
  ]);

  await prisma.transaction.createMany({
    data: [
      {
        title: 'Аванс за декабрь',
        amount: 75000,
        type: 'income',
        categoryId: salary.id,
        date: '2026-12-05',
        note: 'Основное место работы',
        userId: newUser.id,
      },
      {
        title: 'Закупка продуктов на неделю',
        amount: 14850,
        type: 'expense',
        categoryId: food.id,
        date: '2026-12-06',
        note: 'Супермаркет у дома',
        userId: newUser.id,
      },
      {
        title: 'Такси до офиса',
        amount: 2620,
        type: 'expense',
        categoryId: transport.id,
        date: '2026-12-07',
        userId: newUser.id,
      },
      {
        title: 'Ужин в ресторане и кофе',
        amount: 13400,
        type: 'expense',
        categoryId: cafe.id,
        date: '2026-12-08',
        note: 'Превышение месячного лимита',
        userId: newUser.id,
      },
      {
        title: 'Билеты в кино и театр',
        amount: 4200,
        type: 'expense',
        categoryId: fun.id,
        date: '2026-12-10',
        userId: newUser.id,
      },
      {
        title: 'Зарплата за ноябрь',
        amount: 140000,
        type: 'income',
        categoryId: salary.id,
        date: '2026-11-25',
        userId: newUser.id,
      },
      {
        title: 'Продукты и бытовая химия',
        amount: 18400,
        type: 'expense',
        categoryId: food.id,
        date: '2026-11-18',
        userId: newUser.id,
      },
      {
        title: 'Зарплата за октябрь',
        amount: 135000,
        type: 'income',
        categoryId: salary.id,
        date: '2026-10-25',
        userId: newUser.id,
      },
    ],
  });

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, newUser.id, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24,
  });

  return { ok: true };
}

export async function exitDemoToRegisterAction() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  if (userId) {
    await prisma.user.deleteMany({
      where: {
        id: userId,
        accessCode: { startsWith: 'DEMO-' },
      },
    });
  }

  cookieStore.delete(AUTH_COOKIE_NAME);
  redirect('/auth');
}
