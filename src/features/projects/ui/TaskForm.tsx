import type { FormEvent } from 'react';
import { Button, SelectField, TextArea, TextField, useFormState } from '@/shared';
import type { NewTask, TaskPriority } from '../model/types';

export function TaskForm({ loading, error, onSubmit, onCancel }: { loading: boolean; error: string | null; onSubmit: (d: NewTask) => void; onCancel: () => void }) {
  const { values, onChange } = useFormState({ title: '', description: '', priority: 'medium' });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ ...values, priority: values.priority as TaskPriority });
  };
  return (
    <form onSubmit={submit} className="form-stack">
      <TextField label="Title" name="title" value={values.title} onChange={onChange} required />
      <TextArea label="Description" name="description" value={values.description} onChange={onChange} />
      <SelectField
        label="Priority"
        name="priority"
        value={values.priority}
        onChange={onChange}
        options={[
          { value: 'low', label: 'Low' },
          { value: 'medium', label: 'Medium' },
          { value: 'high', label: 'High' },
        ]}
      />
      {error && <div className="inline-alert" role="alert">{error}</div>}
      <div className="form-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>Add task</Button>
      </div>
    </form>
  );
}
