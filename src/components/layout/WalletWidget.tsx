'use client';

import { useState } from 'react';
import { Check, Copy, LogOut, Sparkles, UserPlus } from 'lucide-react';
import { logoutWalletAction } from '@/actions/auth';
import { exitDemoToRegisterAction } from '@/actions/demo';
import { Button } from '@/components/ui/button';
import { useToastStore } from '@/store/useToastStore';

interface Props {
  accessCode: string;
}

export function WalletWidget({ accessCode }: Props) {
  const showToast = useToastStore((state) => state.showToast);
  const [copied, setCopied] = useState(false);

  const isDemo = accessCode.startsWith('DEMO-');

  async function handleCopy() {
    await navigator.clipboard.writeText(accessCode);
    setCopied(true);
    showToast('Код кошелька скопирован');
    setTimeout(() => setCopied(false), 2000);
  }

  if (isDemo) {
    return (
      <div className="mt-4 md:mt-auto pt-4 border-t space-y-2.5">
        <div className="rounded-lg border border-amber-300 bg-amber-50/80 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
            <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>Демо-режим</span>
          </div>
          <p className="text-[11px] leading-snug text-amber-800">
            Тестовые данные хранятся 24 часа и автоматически удаляются. Для
            постоянного учёта создайте личный кошелёк.
          </p>
        </div>

        <form action={exitDemoToRegisterAction}>
          <Button
            type="submit"
            size="sm"
            className="w-full justify-start gap-2 cursor-pointer text-xs hover:bg-zinc-800"
          >
            <UserPlus className="h-3.5 w-3.5" />
            Создать свой кошелёк
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="mt-4 md:mt-auto pt-4 border-t space-y-2.5">
      <div className="rounded-lg border bg-zinc-50 p-3 space-y-2">
        <div className="text-xs font-medium text-zinc-500">
          Ваш код для входа
        </div>
        <div className="flex items-center justify-between gap-2">
          <code className="text-xs font-bold tracking-wider text-zinc-900 select-all">
            {accessCode}
          </code>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={handleCopy}
            aria-label="Скопировать код кошелька"
            className="h-7 w-7 cursor-pointer text-zinc-500 hover:text-zinc-900"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </Button>
        </div>
        <p className="text-[11px] leading-snug text-zinc-500">
          Сохраните этот код и свой пароль для входа с других устройств.
        </p>
      </div>

      <form action={logoutWalletAction}>
        <Button
          type="submit"
          variant="outline"
          size="sm"
          className="w-full justify-start gap-2 cursor-pointer text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          Выйти из кошелька
        </Button>
      </form>
    </div>
  );
}
