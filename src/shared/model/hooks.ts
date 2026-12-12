import { useDispatch } from 'react-redux';
import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';

/**
 * Feature-agnostic dispatch hook able to dispatch thunks.
 * Features use this instead of the app-level `AppDispatch` so that they
 * do not depend on the composition root (app layer).
 */
// `any` for state/extra is intentional: each feature's thunks declare their own
// narrower `extra` contract, which the app container is guaranteed to satisfy.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const useThunkDispatch = useDispatch.withTypes<ThunkDispatch<any, any, UnknownAction>>();
