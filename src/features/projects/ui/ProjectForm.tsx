import type { FormEvent } from 'react';
import { Button, TextArea, TextField, useFormState } from '@/shared';
import type { NewProject } from '../model/types';

const COLORS = ['#4f46e5', '#0891b2', '#db2777', '#16a34a', '#ea580c', '#7c3aed'];

export function ProjectForm({ loading, error, onSubmit, onCancel }: { loading: boolean; error: string | null; onSubmit: (d: NewProject) => void; onCancel: () => void }) {
  const { values, onChange, setValues } = useFormState({ name: '', description: '', color: COLORS[0] });
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit(values);
  };
  return (
    <form onSubmit={submit} className="form-stack">
      <TextField label="Project name" name="name" value={values.name} onChange={onChange} placeholder="e.g. Diploma project" required />
      <TextArea label="Description" name="description" value={values.description} onChange={onChange} />
      <div className="field">
        <span className="field__label">Color</span>
        <div className="swatches">
          {COLORS.map((c) => (
            <button
              type="button"
              key={c}
              className={c === values.color ? 'swatch swatch--active' : 'swatch'}
              style={{ background: c }}
              aria-label={`Color ${c}`}
              onClick={() => setValues((v) => ({ ...v, color: c }))}
            />
          ))}
        </div>
      </div>
      {error && <div className="inline-alert" role="alert">{error}</div>}
      <div className="form-actions">
        <Button type="button" variant="ghost" onClick={onCancel}>Cancel</Button>
        <Button type="submit" loading={loading}>Create project</Button>
      </div>
    </form>
  );
}
