/**
 * Uniform shape for every asynchronous request tracked in Redux.
 * Using one discriminated status field (instead of several booleans)
 * makes impossible states like "loading && error" unrepresentable.
 */
export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface AsyncState {
  status: RequestStatus;
  error: string | null;
}

export const initialAsyncState: AsyncState = { status: 'idle', error: null };

export const startLoading = (s: AsyncState) => {
  s.status = 'loading';
  s.error = null;
};
export const succeed = (s: AsyncState) => {
  s.status = 'succeeded';
  s.error = null;
};
export const failWith = (s: AsyncState, error: string | undefined) => {
  s.status = 'failed';
  s.error = error ?? 'Unexpected error';
};
