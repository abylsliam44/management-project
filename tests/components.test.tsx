import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LoginForm } from '@/features/auth/ui/LoginForm';
import { AsyncView } from '@/shared';

describe('presentational components', () => {
  it('LoginForm emits credentials and shows errors', async () => {
    const onSubmit = vi.fn();
    render(<LoginForm loading={false} error="Invalid email or password" onSubmit={onSubmit} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid email or password');
    await userEvent.click(screen.getByRole('button', { name: /sign in/i }));
    expect(onSubmit).toHaveBeenCalledWith({ email: 'demo@aitu.edu.kz', password: 'password123' });
  });

  it('AsyncView renders loading, error (with retry) and success states', async () => {
    const retry = vi.fn();
    const { rerender } = render(<AsyncView status="loading" error={null}>content</AsyncView>);
    expect(screen.getByRole('status')).toBeInTheDocument();

    rerender(<AsyncView status="failed" error="Boom" onRetry={retry}>content</AsyncView>);
    expect(screen.getByText('Boom')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(retry).toHaveBeenCalled();

    rerender(<AsyncView status="succeeded" error={null}>content</AsyncView>);
    expect(screen.getByText('content')).toBeInTheDocument();
  });
});
