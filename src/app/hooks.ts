import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from './store';

// App-level typed hooks (used by layouts/pages; features use their own local types).
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
