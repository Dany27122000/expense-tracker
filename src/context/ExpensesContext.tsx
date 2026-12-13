import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from 'react';
import { expensesApi } from '@/services/expensesApi';
import type { ExpensesAction, ExpensesState } from '@/types/expense';

const initialState: ExpensesState = {
  transactions: [],
  categories: [],
  isLoading: true,
  error: null,
};

function expensesReducer(
  state: ExpensesState,
  action: ExpensesAction
): ExpensesState {
  switch (action.type) {
    case 'FETCH_START':
      return { ...state, isLoading: true, error: null };

    case 'FETCH_SUCCESS':
      return {
        ...state,
        isLoading: false,
        transactions: action.payload.transactions,
        categories: action.payload.categories,
      };

    case 'FETCH_ERROR':
      return { ...state, isLoading: false, error: action.payload };

    case 'ADD_TRANSACTION':
      return {
        ...state,
        transactions: [action.payload, ...state.transactions],
      };

    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((tx) =>
          tx.id === action.payload.id ? action.payload : tx
        ),
      };

    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter(
          (tx) => tx.id !== action.payload
        ),
      };

    case 'UPDATE_CATEGORY_LIMIT':
      return {
        ...state,
        categories: state.categories.map((cat) =>
          cat.id === action.payload.categoryId
            ? { ...cat, monthlyLimit: action.payload.monthlyLimit }
            : cat
        ),
      };

    case 'ADD_CATEGORY':
      return {
        ...state,
        categories: [...state.categories, action.payload],
      };

    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((cat) =>
          cat.id === action.payload.id ? action.payload : cat
        ),
      };

    case 'DELETE_CATEGORY':
      return {
        ...state,
        categories: state.categories.filter((cat) => cat.id !== action.payload),
      };

    default:
      return state;
  }
}

const ExpensesStateContext = createContext<ExpensesState | null>(null);
const ExpensesDispatchContext = createContext<Dispatch<ExpensesAction> | null>(
  null
);

export function ExpensesProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(expensesReducer, initialState);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      dispatch({ type: 'FETCH_START' });
      try {
        const data = await expensesApi.fetchInitialData();
        if (!ignore) {
          dispatch({ type: 'FETCH_SUCCESS', payload: data });
        }
      } catch (err) {
        if (!ignore) {
          dispatch({
            type: 'FETCH_ERROR',
            payload:
              err instanceof Error ? err.message : 'Ошибка загрузки данных',
          });
        }
      }
    }

    loadData();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <ExpensesStateContext value={state}>
      <ExpensesDispatchContext value={dispatch}>
        {children}
      </ExpensesDispatchContext>
    </ExpensesStateContext>
  );
}

export function useExpensesState(): ExpensesState {
  const context = useContext(ExpensesStateContext);
  if (context === null) {
    throw new Error(
      'useExpensesState должен использоваться внутри ExpensesProvider'
    );
  }
  return context;
}

export function useExpensesDispatch(): Dispatch<ExpensesAction> {
  const context = useContext(ExpensesDispatchContext);
  if (context === null) {
    throw new Error(
      'useExpensesDispatch должен использоваться внутри ExpensesProvider'
    );
  }
  return context;
}
