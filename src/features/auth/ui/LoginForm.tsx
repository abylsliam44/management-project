import type { FormEvent } from 'react';
import { Button, TextField, useFormState } from '@/shared';

interface Props {
  loading: boolean;
  error: string | null;
  onSubmit: (values: { email: string; password: string }) => void;
}

/** Presentational component: no Redux, no API — only props in, events out. */
export function LoginForm({ loading, error, onSubmit }: Props) {
  const { values, onChange } = useFormState({ email: 'demo@aitu.edu.kz', password: 'password123' });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };
  return (
    <form className="login-form" onSubmit={submit} noValidate>
      <TextField label="Email" name="email" type="email" autoComplete="username" value={values.email} onChange={onChange} required />
      <TextField label="Password" name="password" type="password" autoComplete="current-password" value={values.password} onChange={onChange} required />
      {error && (
        <div className="inline-alert" role="alert">
          {error}
        </div>
      )}
      <Button type="submit" loading={loading} className="btn--block">
        Sign in
      </Button>
      <p className="muted small">Demo account: demo@aitu.edu.kz / password123</p>
    </form>
  );
}
