import { useEffect, useState } from 'react';

/**
 * Debounces a string value for smooth local filtering.
 * Emptying the value clears immediately so tapping Clear feels instantaneous.
 */
export function useDebouncedValue(value: string, delayMs = 200): string {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    if (value.trim() === '') {
      setDebounced('');
      return;
    }

    const timer = setTimeout(() => {
      setDebounced(value);
    }, delayMs);

    return () => {
      clearTimeout(timer);
    };
  }, [value, delayMs]);

  return debounced;
}
