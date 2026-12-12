import { useCallback, useState, type ChangeEvent } from 'react';

/** Minimal controlled-form helper shared by all feature forms. */
export function useFormState<T extends Record<string, string>>(initial: T) {
  const [values, setValues] = useState<T>(initial);
  const onChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setValues((v) => ({ ...v, [e.target.name]: e.target.value })),
    [],
  );
  const reset = useCallback((next?: T) => setValues(next ?? initial), [initial]);
  return { values, setValues, onChange, reset };
}
