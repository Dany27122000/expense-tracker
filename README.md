# ExpenseTracker — Учёт личных финансов и бюджетных лимитов

Современное веб-приложение для контроля личных доходов, расходов и месячных лимитов по категориям. Проект построен как эволюция фронтенд- и фулстек-архитектуры: от чистого клиентского SPA до промышленного стейт-менеджмента и полноценного Next.js-приложения с базой данных PostgreSQL.

**Рабочее приложение:** https://expense-tracker-wallet-budgetcraft.vercel.app/ *(регистрация личного кошелька или 24-часовой демо-режим в один клик)*


---

## Основной функционал

- **Персональные кошельки и безопасность (`feat/nextjs-postgres`):** регистрация с генерацией 6-значного кода (`WALLET-XXXXXX`), хэширование паролей (`crypto.scryptSync` с солью), одноразовый резервный ключ восстановления (`KEY-XXXX-XXXX`), защита маршрутов через Proxy и `HttpOnly` cookie, а также изолированный **24-часовой демо-режим** с автоочисткой через `pg_cron`.
- **Аналитика по месяцам и дашборд:** расчёт баланса, общих доходов и расходов за любой выбранный месяц из последних 12 месяцев (или за весь период), прогресс-бары лимитов по категориям с индикацией перерасхода.
- **Полный CRUD транзакций:** добавление, просмотр, редактирование и удаление операций с подтверждением действия.
- **Умный поиск и фильтрация:** живой поиск по названию и заметкам с `debounce`, фильтрация по месяцу, типу операции и категории с синхронизацией состояния в URL (`searchParams`).
- **Управление категориями и лимитами:** создание, редактирование (название, цвет индикатора, месячный лимит) и защита ссылочной целостности (запрет удаления категории, к которой привязаны транзакции).

---

## Архитектура и эволюция стека по веткам

Репозиторий разделён на три ветки, демонстрирующие владение разными подходами и стеками в экосистеме React:

| Ветка | Архитектурный подход | Ключевой стек |
| :--- | :--- | :--- |
| **`main`** *(v1.1)* | **Pure React SPA** — локальная архитектура без внешних стейт-менеджеров | React 19, TypeScript, Vite, React Router v7, Context API + `useReducer`, `localStorage`, Tailwind CSS, `shadcn/ui`, Vitest |
| **`feat/redux-toolkit`** | **Enterprise State Management** — разделение серверного кэша и UI-состояния + оптимизация бандла | Redux Toolkit, **RTK Query** (`createApi`, `queryFn`, инвалидация кэша через теги), **Zustand** (глобальные уведомления), `React.lazy` + `Suspense`, code-splitting |
| **`feat/nextjs-postgres`** | **Fullstack App Router** — серверный рендеринг, потоковая загрузка, авторизация и реальная реляционная БД | **Next.js 16** (App Router, Server & Client Components, Streaming SSR, Proxy Guards), **Server Actions** (`'use server'`, `revalidatePath`), **PostgreSQL (Supabase + `pg_cron`)**, **Prisma ORM**, Zustand, Vitest |

---

## Локальный запуск

### 1. Для веток `main` и `feat/redux-toolkit` (SPA на Vite)
```bash
git clone https://github.com
cd expense-tracker
npm install
npm run dev
```

### 2. Для ветки `feat/nextjs-postgres` (Next.js + PostgreSQL)
```bash
git checkout feat/nextjs-postgres
npm install
```
Создайте файл `.env` на основе `.env.example` и укажите строку подключения к PostgreSQL:
```env
DATABASE_URL="postgresql://user:password@host:6543/postgres?pgbouncer=true"
DIRECT_URL="postgresql://user:password@host:5432/postgres"
```
Сгенерируйте клиент Prisma, примените схему БД и запустите сервер:
```bash
npx prisma generate
npx prisma db push
npm run dev
```

---

## Скрипты проекта

- `npm run dev` — запуск сервера разработки
- `npm run build` — проверка типов TypeScript и продакшн-сборка
- `npm run lint` — статический анализ кода (ESLint)
- `npm run format` — форматирование кода (Prettier)
- `npm run test:run` — запуск юнит-тестов (Vitest)
