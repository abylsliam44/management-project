import { initials } from '../lib/format';

export function Avatar({ name, color = '#4f46e5', size = 32 }: { name: string; color?: string; size?: number }) {
  return (
    <span className="avatar" title={name} style={{ background: color, width: size, height: size, fontSize: size * 0.4 }}>
      {initials(name)}
    </span>
  );
}
