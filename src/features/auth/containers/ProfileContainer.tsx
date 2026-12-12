import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useThunkDispatch } from '@/shared';
import { profileStatusReset, selectCurrentUser, selectProfileState, updateProfile } from '../model/authSlice';
import { ProfileView } from '../ui/ProfileView';

export function ProfileContainer() {
  const dispatch = useThunkDispatch();
  const user = useSelector(selectCurrentUser);
  const saveState = useSelector(selectProfileState);
  useEffect(() => () => void dispatch(profileStatusReset()), [dispatch]);
  if (!user) return null;
  return <ProfileView user={user} saveState={saveState} onSave={(patch) => dispatch(updateProfile(patch))} />;
}
