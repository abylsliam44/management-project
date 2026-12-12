import { execFileSync } from 'node:child_process';

describe('architecture fitness function', () => {
  it('no layer/feature boundary violations', () => {
    const out = execFileSync('node', ['scripts/check-boundaries.mjs'], { encoding: 'utf8' });
    expect(out).toMatch(/boundaries respected/);
  });
});
