import type { ReactNode } from 'react';
import { Button } from './Button';
import { Spinner } from './Spinner';
import type { RequestStatus } from '../lib/asyncState';

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="state state--error" role="alert">
      <div className="state__icon">!</div>
      <p className="state__title">Something went wrong</p>
      <p className="state__text">{message}</p>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="state state--empty">
      <p className="state__title">{title}</p>
      {text && <p className="state__text">{text}</p>}
      {action}
    </div>
  );
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="state">
      <Spinner size={28} label={label} />
    </div>
  );
}

interface AsyncViewProps {
  status: RequestStatus;
  error: string | null;
  onRetry?: () => void;
  /** When data is already present, keep showing it during background refreshes. */
  hasData?: boolean;
  loadingLabel?: string;
  children: ReactNode;
}

/**
 * Renders the correct UI for each phase of an async request:
 * idle/loading → spinner, failed → error with retry, succeeded → children.
 */
export function AsyncView({ status, error, onRetry, hasData = false, loadingLabel, children }: AsyncViewProps) {
  if (status === 'failed' && !hasData) return <ErrorState message={error ?? 'Unknown error'} onRetry={onRetry} />;
  if ((status === 'loading' || status === 'idle') && !hasData) return <LoadingState label={loadingLabel} />;
  return (
    <>
      {status === 'failed' && hasData && (
        <div className="inline-alert" role="alert">
          {error} {onRetry && <button className="link" onClick={onRetry}>Retry</button>}
        </div>
      )}
      {children}
    </>
  );
}
