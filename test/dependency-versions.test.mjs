import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));

function lockedVersion(lockfile, packageName) {
  const lock = JSON.parse(readFileSync(join(repoRoot, lockfile), 'utf8'));
  return lock.packages?.[`node_modules/${packageName}`]?.version;
}

function atLeast(actual, minimum) {
  const a = actual.split('.').map(Number);
  const b = minimum.split('.').map(Number);
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av !== bv) return av > bv;
  }
  return true;
}

test('locked dependency versions contain the security fixes', () => {
  const crossSpawn = lockedVersion('package-lock.json', 'cross-spawn');
  assert.ok(crossSpawn, 'cross-spawn should be present in the root lockfile');
  assert.ok(
    atLeast(crossSpawn, '7.1.0'),
    `cross-spawn ${crossSpawn} must be at least 7.1.0 (GHSA-ghv9-86vm-4v8m)`,
  );

  const reactRouter = lockedVersion('frontend/package-lock.json', 'react-router');
  assert.ok(reactRouter, 'react-router should be present in the frontend lockfile');
  assert.ok(
    atLeast(reactRouter, '7.18.3'),
    `react-router ${reactRouter} must be at least 7.18.3 (GHSA-x8j4-g9rr-8j87)`,
  );
});
