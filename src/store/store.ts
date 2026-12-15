import { configureStore } from '@reduxjs/toolkit';
import { expensesApiSlice } from './expensesApiSlice';

export const store = configureStore({
  reducer: {
    [expensesApiSlice.reducerPath]: expensesApiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(expensesApiSlice.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
