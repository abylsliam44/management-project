#!/usr/bin/env node
/**
 * Architectural fitness function: enforces the layer dependency rules.
 *
 *   app → pages → layouts → features → shared / core → mocks
 *
 *  - shared   : may import nothing from the project (only npm packages)
 *  - core     : may import shared and mocks
 *  - features : may import core and shared; NEVER another feature or app/pages/layouts
 *  - pages/layouts : may import features ONLY through their public index
 *  - mocks    : standalone
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const SRC = new URL('../src', import.meta.url).pathname;
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|jsx?)$/.test(name)) files.push(p);
  }
})(SRC);

const IMPORT_RE = /(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)/g;
const layerOf = (rel) => rel.split(sep)[0];
const violations = [];

for (const file of files) {
  const rel = relative(SRC, file);
  const layer = layerOf(rel);
  const feature = layer === 'features' ? rel.split(sep)[1] : null;
  const code = readFileSync(file, 'utf8');
  for (const m of code.matchAll(IMPORT_RE)) {
    const spec = m[1] ?? m[2];
    if (!spec.startsWith('@/')) {
      // relative imports must not escape the current feature
      if (feature && spec.startsWith('.')) {
        const target = relative(SRC, join(file, '..', spec));
        if (!target.startsWith(join('features', feature))) violations.push(`${rel}: relative import escapes feature → ${spec}`);
      }
      continue;
    }
    const [targetLayer, targetFeature, ...deep] = spec.slice(2).split('/');
    const fail = (why) => violations.push(`${rel}: ${why} → ${spec}`);

    switch (layer) {
      case 'shared':
        fail('shared must not depend on other layers');
        break;
      case 'core':
        if (!['core', 'shared', 'mocks'].includes(targetLayer)) fail('core may depend only on shared/mocks');
        break;
      case 'mocks':
        fail('mocks must be standalone');
        break;
      case 'features':
        if (targetLayer === 'features' && targetFeature !== feature) fail(`feature "${feature}" imports another feature`);
        else if (['app', 'pages', 'layouts', 'mocks'].includes(targetLayer)) fail('features must not depend on upper layers');
        break;
      case 'pages':
      case 'layouts':
        if (targetLayer === 'features' && deep.length) fail('use the feature public API (index.ts), not deep imports');
        if (targetLayer === 'app') fail('pages/layouts must not depend on app');
        break;
      case 'app':
        if (targetLayer === 'features' && deep.length) fail('use the feature public API (index.ts), not deep imports');
        break;
    }
  }
}

if (violations.length) {
  console.error(`✗ ${violations.length} architecture violation(s):\n  ` + violations.join('\n  '));
  process.exit(1);
}
console.log(`✓ Architecture boundaries respected (${files.length} files checked)`);
