import { randomBytes } from 'crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export const AUTH_COOKIE_NAME = 'expense_user_id';

export function generateAccessCode(): string {
  const randomNum = Math.floor(100000 + Math.random() * 900000);
  return `WALLET-${randomNum}`;
}

export function generateRecoveryKey(): string {
  const hex = randomBytes(4).toString('hex').toUpperCase();
  return `KEY-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!userId) return null;

  return prisma.user.findUnique({
    where: { id: userId },
  });
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth');
  }
  return user;
}
