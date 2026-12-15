import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router';
import { AppLayout } from '@/components/layout/AppLayout';
import { DashboardPage } from '@/pages/DashboardPage';

const TransactionsPage = lazy(() =>
  import('@/pages/TransactionsPage').then((m) => ({
    default: m.TransactionsPage,
  }))
);
const TransactionDetailsPage = lazy(() =>
  import('@/pages/TransactionDetailsPage').then((m) => ({
    default: m.TransactionDetailsPage,
  }))
);
const CategoriesPage = lazy(() =>
  import('@/pages/CategoriesPage').then((m) => ({
    default: m.CategoriesPage,
  }))
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({
    default: m.NotFoundPage,
  }))
);

export function App() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-500">Загрузка...</div>}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="transactions" element={<TransactionsPage />} />
          <Route path="transactions/:id" element={<TransactionDetailsPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default App;
