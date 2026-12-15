import { createApi, fakeBaseQuery } from '@reduxjs/toolkit/query/react';
import { expensesApi } from '@/services/expensesApi';
import type { Category, Transaction } from '@/types/expense';

interface InitialDataResponse {
  transactions: Transaction[];
  categories: Category[];
}

export const expensesApiSlice = createApi({
  reducerPath: 'expensesApi',
  baseQuery: fakeBaseQuery<string>(),
  tagTypes: ['Transactions', 'Categories'],
  endpoints: (builder) => ({
    getInitialData: builder.query<InitialDataResponse, void>({
      async queryFn() {
        try {
          const data = await expensesApi.fetchInitialData();
          return { data };
        } catch (err) {
          return {
            error:
              err instanceof Error ? err.message : 'Ошибка загрузки данных',
          };
        }
      },
      providesTags: ['Transactions', 'Categories'],
    }),

    createTransaction: builder.mutation<Transaction, Omit<Transaction, 'id'>>({
      async queryFn(newTx) {
        try {
          const data = await expensesApi.createTransaction(newTx);
          return { data };
        } catch (err) {
          return {
            error:
              err instanceof Error ? err.message : 'Ошибка создания операции',
          };
        }
      },
      invalidatesTags: ['Transactions'],
    }),

    updateTransaction: builder.mutation<Transaction, Transaction>({
      async queryFn(updatedTx) {
        try {
          const data = await expensesApi.updateTransaction(updatedTx);
          return { data };
        } catch (err) {
          return {
            error:
              err instanceof Error ? err.message : 'Ошибка обновления операции',
          };
        }
      },
      invalidatesTags: ['Transactions'],
    }),

    deleteTransaction: builder.mutation<string, string>({
      async queryFn(id) {
        try {
          const data = await expensesApi.deleteTransaction(id);
          return { data };
        } catch (err) {
          return {
            error:
              err instanceof Error ? err.message : 'Ошибка удаления операции',
          };
        }
      },
      invalidatesTags: ['Transactions'],
    }),

    createCategory: builder.mutation<Category, Omit<Category, 'id'>>({
      async queryFn(newCat) {
        try {
          const data = await expensesApi.createCategory(newCat);
          return { data };
        } catch (err) {
          return {
            error:
              err instanceof Error ? err.message : 'Ошибка создания категории',
          };
        }
      },
      invalidatesTags: ['Categories'],
    }),

    updateCategory: builder.mutation<Category, Category>({
      async queryFn(updatedCat) {
        try {
          const data = await expensesApi.updateCategory(updatedCat);
          return { data };
        } catch (err) {
          return {
            error:
              err instanceof Error
                ? err.message
                : 'Ошибка обновления категории',
          };
        }
      },
      invalidatesTags: ['Categories'],
    }),

    deleteCategory: builder.mutation<string, string>({
      async queryFn(id) {
        try {
          const data = await expensesApi.deleteCategory(id);
          return { data };
        } catch (err) {
          return {
            error:
              err instanceof Error ? err.message : 'Ошибка удаления категории',
          };
        }
      },
      invalidatesTags: ['Categories'],
    }),
  }),
});

export const {
  useGetInitialDataQuery,
  useCreateTransactionMutation,
  useUpdateTransactionMutation,
  useDeleteTransactionMutation,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} = expensesApiSlice;
