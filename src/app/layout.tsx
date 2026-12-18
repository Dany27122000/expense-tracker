import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { PwaRegister } from '@/components/layout/PwaRegister';
import { SidebarNav } from '@/components/layout/SidebarNav';
import { ToastContainer } from '@/components/ui/ToastContainer';
import { getCurrentUser } from '@/lib/session';
import './globals.css';

const inter = Inter({ subsets: ['latin', 'cyrillic'] });

export const metadata: Metadata = {
  title: 'ExpenseTracker — Учёт личных финансов',
  description: 'Персональный трекер доходов, расходов и бюджетных лимитов',
  icons: {
    apple: '/pwa-icons/180',
  },
};

async function AuthenticatedSidebar() {
  const user = await getCurrentUser();
  if (!user) return null;
  return <SidebarNav accessCode={user.accessCode} />;
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className={`${inter.className} antialiased`}>
        <div className="min-h-screen flex flex-col md:flex-row bg-zinc-50 text-zinc-900">
          <Suspense fallback={null}>
            <AuthenticatedSidebar />
          </Suspense>
          <main className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto">
            {children}
          </main>
          <ToastContainer />
          <PwaRegister />
        </div>
      </body>
    </html>
  );
}
