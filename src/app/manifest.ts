import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'ExpenseTracker — Учёт личных финансов',
    short_name: 'ExpenseTracker',
    description: 'Персональный трекер доходов, расходов и бюджетных лимитов',
    start_url: '/',
    display: 'standalone',
    background_color: '#fafafa',
    theme_color: '#18181b',
    icons: [
      {
        src: '/pwa-icons/180',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        src: '/pwa-icons/512',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
