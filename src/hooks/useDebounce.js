import { useState, useEffect } from 'react';

/**
 * Custom hook that debounces a rapidly changing value (e.g. search input).
 * Waits for `delay` ms of inactivity before returning the updated value.
 */
export function useDebounce(value, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    // Schedule state update after the delay
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    // Clear timeout if value or delay changes before timer completes
    return () => {
      clearTimeout(timer);
    };
  }, [value, delay]);

  return debouncedValue;
}
