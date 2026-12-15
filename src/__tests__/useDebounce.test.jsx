import { renderHook, act } from '@testing-library/react';
import { useDebounce } from '../hooks/useDebounce';

describe('useDebounce hook', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('delays updating the debounced value until delay expires', () => {
    const { result, rerender } = renderHook(
      ({ value, delay }) => useDebounce(value, delay),
      { initialProps: { value: 'react', delay: 400 } }
    );

    expect(result.current).toBe('react');

    // Update value and advance time just short of the 400ms delay
    rerender({ value: 'node', delay: 400 });
    act(() => {
      jest.advanceTimersByTime(399);
    });
    expect(result.current).toBe('react');

    // Advance remaining 1ms to trigger the debounced update
    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe('node');
  });
});
