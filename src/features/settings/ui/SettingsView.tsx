import { Button, Card, SelectField } from '@/shared';
import type { SettingsState, ThemeMode } from '../model/settingsSlice';

interface Props {
  settings: SettingsState;
  networkSupported: boolean;
  onTheme: (t: ThemeMode) => void;
  onLanguage: (l: SettingsState['language']) => void;
  onNotifications: (p: Partial<SettingsState['notifications']>) => void;
  onDeveloper: (p: Partial<SettingsState['developer']>) => void;
  onResetData: () => void;
  onResetSettings: () => void;
}

function Toggle({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="toggle-row">
      <div>
        <span className="toggle-row__label">{label}</span>
        <span className="muted small">{description}</span>
      </div>
      <input type="checkbox" className="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  );
}

export function SettingsView(p: Props) {
  const { settings: s } = p;
  return (
    <div className="grid grid--2">
      <Card title="Appearance">
        <div className="segmented" role="radiogroup" aria-label="Theme">
          {(['light', 'dark', 'system'] as const).map((t) => (
            <button key={t} role="radio" aria-checked={s.theme === t} className={s.theme === t ? 'segmented__item is-active' : 'segmented__item'} onClick={() => p.onTheme(t)}>
              {t[0].toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
        <SelectField
          label="Language"
          value={s.language}
          onChange={(e) => p.onLanguage(e.target.value as SettingsState['language'])}
          options={[
            { value: 'en', label: 'English' },
            { value: 'ru', label: 'Русский' },
            { value: 'kk', label: 'Қазақша' },
          ]}
          hint="Stored preference (UI translation is out of scope for this assignment)."
        />
      </Card>

      <Card title="Notifications">
        <Toggle label="Task updates" description="Notify me when a task is completed" checked={s.notifications.taskUpdates} onChange={(v) => p.onNotifications({ taskUpdates: v })} />
        <Toggle label="Pop-up toasts" description="Show a toast in the corner for new notifications" checked={s.notifications.toasts} onChange={(v) => p.onNotifications({ toasts: v })} />
      </Card>

      <Card title="Developer · network simulation" className="span-2">
        {p.networkSupported ? (
          <>
            <p className="muted small">Controls the mock REST server so you can demonstrate loading and error states.</p>
            <div className="range-row">
              <label htmlFor="latency">Latency: <strong>{s.developer.latencyMs} ms</strong></label>
              <input id="latency" type="range" min={0} max={3000} step={50} value={s.developer.latencyMs} onChange={(e) => p.onDeveloper({ latencyMs: Number(e.target.value) })} />
            </div>
            <div className="range-row">
              <label htmlFor="failure">Failure rate: <strong>{Math.round(s.developer.failureRate * 100)}%</strong></label>
              <input id="failure" type="range" min={0} max={1} step={0.05} value={s.developer.failureRate} onChange={(e) => p.onDeveloper({ failureRate: Number(e.target.value) })} />
            </div>
            <div className="form-actions">
              <Button variant="secondary" onClick={p.onResetData}>Reset demo data</Button>
              <Button variant="ghost" onClick={p.onResetSettings}>Restore default settings</Button>
            </div>
          </>
        ) : (
          <p className="muted">Running against a real REST API — simulation is disabled.</p>
        )}
      </Card>
    </div>
  );
}
