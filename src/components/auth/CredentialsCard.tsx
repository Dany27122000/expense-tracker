'use client';

import { useState } from 'react';
import { Check, Copy, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToastStore } from '@/store/useToastStore';

interface Props {
  accessCode: string;
  recoveryKey: string;
  onContinue: () => void;
}

export function CredentialsCard({
  accessCode,
  recoveryKey,
  onContinue,
}: Props) {
  const showToast = useToastStore((state) => state.showToast);
  const [copiedAll, setCopiedAll] = useState(false);

  async function handleCopyCredentials() {
    const text = `Код кошелька: ${accessCode}\nРезервный ключ: ${recoveryKey}`;
    await navigator.clipboard.writeText(text);
    setCopiedAll(true);
    showToast('Данные скопированы');
    setTimeout(() => setCopiedAll(false), 2000);
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center space-y-2">
          <div className="mx-auto p-3 bg-emerald-600 text-white rounded-xl w-fit">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <CardTitle className="text-xl">Сохраните данные доступа</CardTitle>
          <CardDescription>
            Резервный ключ показывается только один раз — он понадобится, если
            вы забудете пароль.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="rounded-lg border bg-zinc-50 p-4 space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Код кошелька:</span>
              <code className="font-bold text-zinc-900 select-all">
                {accessCode}
              </code>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-zinc-500">Резервный ключ:</span>
              <code className="font-bold text-emerald-700 select-all">
                {recoveryKey}
              </code>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={handleCopyCredentials}
            className="w-full gap-2 cursor-pointer"
          >
            {copiedAll ? (
              <Check className="h-4 w-4 text-emerald-600" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            {copiedAll ? 'Скопировано' : 'Скопировать код и ключ'}
          </Button>

          <Button
            type="button"
            onClick={onContinue}
            className="w-full cursor-pointer hover:bg-zinc-800"
          >
            Перейти в дашборд
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
