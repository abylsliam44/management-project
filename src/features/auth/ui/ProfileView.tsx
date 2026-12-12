import { useEffect, type FormEvent } from 'react';
import { Avatar, Badge, Button, Card, TextField, useFormState, type AsyncState } from '@/shared';
import type { ProfileUpdate, User } from '../model/types';

interface Props {
  user: User;
  saveState: AsyncState;
  onSave: (patch: ProfileUpdate) => void;
}

export function ProfileView({ user, saveState, onSave }: Props) {
  const { values, onChange, setValues } = useFormState({ name: user.name, email: user.email, position: user.position });
  useEffect(() => setValues({ name: user.name, email: user.email, position: user.position }), [user, setValues]);

  const dirty = values.name !== user.name || values.email !== user.email || values.position !== user.position;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave(values);
  };

  return (
    <div className="grid grid--profile">
      <Card>
        <div className="profile-summary">
          <Avatar name={user.name} color={user.avatarColor} size={72} />
          <h2>{user.name}</h2>
          <p className="muted">{user.position}</p>
          <Badge tone="accent">{user.role}</Badge>
        </div>
      </Card>
      <Card title="Edit profile">
        <form onSubmit={submit} className="form-stack">
          <TextField label="Full name" name="name" value={values.name} onChange={onChange} />
          <TextField label="Email" name="email" type="email" value={values.email} onChange={onChange} />
          <TextField label="Position" name="position" value={values.position} onChange={onChange} />
          {saveState.status === 'failed' && <div className="inline-alert" role="alert">{saveState.error}</div>}
          {saveState.status === 'succeeded' && !dirty && <div className="inline-success">Profile saved</div>}
          <div className="form-actions">
            <Button type="submit" disabled={!dirty} loading={saveState.status === 'loading'}>
              Save changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
