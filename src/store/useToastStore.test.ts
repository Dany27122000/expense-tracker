import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useToastStore } from './useToastStore';

describe('useToastStore', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    useToastStore.setState({ toasts: [] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('добавляет уведомление и автоматически удаляет его через 5 секунд', () => {
    useToastStore.getState().showToast('Операция сохранена');

    expect(useToastStore.getState().toasts).toHaveLength(1);
    expect(useToastStore.getState().toasts[0]).toMatchObject({
      message: 'Операция сохранена',
      variant: 'success',
    });

    vi.advanceTimersByTime(5000);

    expect(useToastStore.getState().toasts).toHaveLength(0);
  });

  it('позволяет закрыть уведомление вручную до истечения таймера', () => {
    useToastStore.getState().showToast('Ошибка сети', 'error');
    const createdId = useToastStore.getState().toasts[0].id;

    useToastStore.getState().removeToast(createdId);

    expect(useToastStore.getState().toasts).toHaveLength(0);
  });
});
