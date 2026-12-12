import { useCallback } from 'react';
import { useSelector } from 'react-redux';
import { useThunkDispatch } from '@/shared';
import { selectToasts, toastDismissed } from '../model/notificationsSlice';
import { ToastStack } from '../ui/ToastStack';

export function ToastContainer() {
  const dispatch = useThunkDispatch();
  const toasts = useSelector(selectToasts);
  const dismiss = useCallback((id: string) => dispatch(toastDismissed(id)), [dispatch]);
  return <ToastStack toasts={toasts} onDismiss={dismiss} />;
}
