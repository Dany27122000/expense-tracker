'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Wallet } from 'lucide-react';
import {
  loginWalletAction,
  registerWalletAction,
  resetPasswordAction,
} from '@/actions/auth';
import { CredentialsCard } from '@/components/auth/CredentialsCard';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToastStore } from '@/store/useToastStore';

type AuthMode = 'login' | 'register' | 'reset';

const TABS: { id: AuthMode; label: string }[] = [
  { id: 'register', label: 'Новый' },
  { id: 'login', label: 'Вход' },
  { id: 'reset', label: 'Забыл пароль' },
];

export default function AuthPage() {
  const router = useRouter();
  const showToast = useToastStore((state) => state.showToast);

  const [mode, setMode] = useState<AuthMode>('register');
  const [accessCode, setAccessCode] = useState('');
  const [recoveryKey, setRecoveryKey] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorText, setErrorText] = useState('');
  const [isPending, setIsPending] = useState(false);
  const [createdCredentials, setCreatedCredentials] = useState<{
    accessCode: string;
    recoveryKey: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorText('');
    setIsPending(true);

    try {
      if (mode === 'register') {
        const result = await registerWalletAction(password);
        if (!result.ok || !result.accessCode || !result.recoveryKey) {
          setErrorText(result.error ?? 'Ошибка создания кошелька');
          return;
        }
        setCreatedCredentials({
          accessCode: result.accessCode,
          recoveryKey: result.recoveryKey,
        });
        showToast('Кошелёк успешно создан');
        return;
      }

      const result =
        mode === 'login'
          ? await loginWalletAction(accessCode, password)
          : await resetPasswordAction(accessCode, recoveryKey, password);

      if (!result.ok) {
        setErrorText(result.error ?? 'Ошибка авторизации');
        return;
      }

      showToast(mode === 'login' ? 'Вход выполнен' : 'Пароль успешно обновлён');
      router.push('/');
      router.refresh();
    } finally {
      setIsPending(false);
    }
  }

  if (createdCredentials) {
    return (
      <CredentialsCard
        accessCode={createdCredentials.accessCode}
        recoveryKey={createdCredentials.recoveryKey}
        onContinue={() => {
          router.push('/');
          router.refresh();
        }}
      />
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto p-3 bg-zinc-900 text-white rounded-xl w-fit">
            <Wallet className="w-6 h-6" />
          </div>
          <CardTitle className="text-2xl">ExpenseTracker</CardTitle>
          <CardDescription>
            {mode === 'register' &&
              'Создайте личный кошелёк — мы выдадим код доступа и резервный ключ'}
            {mode === 'login' &&
              'Войдите в свой кошелёк по 6-значному коду и паролю'}
            {mode === 'reset' &&
              'Установите новый пароль с помощью резервного ключа'}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-3 gap-1 p-1 bg-zinc-100 rounded-lg">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setMode(tab.id);
                  setErrorText('');
                }}
                className={`py-1.5 text-xs sm:text-sm font-medium rounded-md cursor-pointer transition-colors ${
                  mode === tab.id
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {(mode === 'login' || mode === 'reset') && (
              <div className="space-y-1.5">
                <Label htmlFor="login-code">Код кошелька</Label>
                <Input
                  id="login-code"
                  required
                  placeholder="WALLET-123456"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value)}
                />
              </div>
            )}

            {mode === 'reset' && (
              <div className="space-y-1.5">
                <Label htmlFor="recovery-key">Резервный ключ</Label>
                <Input
                  id="recovery-key"
                  required
                  placeholder="KEY-XXXX-XXXX"
                  value={recoveryKey}
                  onChange={(e) => setRecoveryKey(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="wallet-password">
                {mode === 'register' && 'Придумайте пароль'}
                {mode === 'login' && 'Пароль'}
                {mode === 'reset' && 'Новый пароль'}
              </Label>
              <div className="relative">
                <Input
                  id="wallet-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={4}
                  placeholder="Минимум 4 символа"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword ? 'Скрыть пароль' : 'Показать пароль'
                  }
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-zinc-700"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {errorText && (
              <p className="text-xs font-medium text-rose-600">{errorText}</p>
            )}

            <Button
              type="submit"
              disabled={isPending}
              className="w-full cursor-pointer hover:bg-zinc-800"
            >
              {isPending
                ? 'Подождите...'
                : mode === 'register'
                  ? 'Создать кошелёк'
                  : mode === 'login'
                    ? 'Войти'
                    : 'Сбросить пароль'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
