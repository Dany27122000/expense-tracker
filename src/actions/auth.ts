'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import {
  AUTH_COOKIE_NAME,
  generateAccessCode,
  generateRecoveryKey,
} from '@/lib/session';

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  accessCode?: string;
  recoveryKey?: string;
}

export async function registerWalletAction(
  password: string
): Promise<AuthActionResult> {
  if (password.trim().length < 4) {
    return { ok: false, error: 'Пароль должен быть не короче 4 символов' };
  }

  let accessCode = generateAccessCode();
  while (await prisma.user.findUnique({ where: { accessCode } })) {
    accessCode = generateAccessCode();
  }

  const recoveryKey = generateRecoveryKey();

  const newUser = await prisma.user.create({
    data: {
      accessCode,
      passwordHash: hashPassword(password),
      recoveryHash: hashPassword(recoveryKey),
    },
  });

  await prisma.category.createMany({
    data: [
      {
        name: 'Продукты',
        monthlyLimit: 25000,
        color: '#10b981',
        userId: newUser.id,
      },
      {
        name: 'Транспорт',
        monthlyLimit: 8000,
        color: '#3b82f6',
        userId: newUser.id,
      },
      {
        name: 'Кафе и рестораны',
        monthlyLimit: 12000,
        color: '#f59e0b',
        userId: newUser.id,
      },
      {
        name: 'Развлечения',
        monthlyLimit: 10000,
        color: '#8b5cf6',
        userId: newUser.id,
      },
      {
        name: 'Зарплата',
        monthlyLimit: 0,
        color: '#059669',
        userId: newUser.id,
      },
    ],
  });

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, newUser.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });

  return { ok: true, accessCode, recoveryKey };
}

export async function loginWalletAction(
  rawCode: string,
  password: string
): Promise<AuthActionResult> {
  const code = rawCode.trim().toUpperCase();
  if (!code || !password) {
    return { ok: false, error: 'Введите код кошелька и пароль' };
  }

  const user = await prisma.user.findUnique({
    where: { accessCode: code },
  });

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return { ok: false, error: 'Неверный код кошелька или пароль' };
  }

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });

  return { ok: true };
}

export async function resetPasswordAction(
  rawCode: string,
  rawRecoveryKey: string,
  newPassword: string
): Promise<AuthActionResult> {
  const code = rawCode.trim().toUpperCase();
  const key = rawRecoveryKey.trim().toUpperCase();

  if (newPassword.trim().length < 4) {
    return {
      ok: false,
      error: 'Новый пароль должен быть не короче 4 символов',
    };
  }

  const user = await prisma.user.findUnique({
    where: { accessCode: code },
  });

  if (!user || !verifyPassword(key, user.recoveryHash)) {
    return { ok: false, error: 'Неверный код кошелька или резервный ключ' };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: hashPassword(newPassword) },
  });

  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 365,
  });

  return { ok: true };
}

export async function logoutWalletAction() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
  redirect('/auth');
}
