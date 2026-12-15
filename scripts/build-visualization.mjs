import { spawnSync } from 'node:child_process';
import { cp, rm } from 'node:fs/promises';
import { resolve } from 'node:path';

const base = process.env.PAGES_BASE || '/';
if (!/^\/(?:[\w.-]+\/)*$/.test(base) || base.includes('../') || base.includes('/./')) {
  throw new Error('PAGES_BASE must be an absolute path ending in a slash.');
}
const vendor = resolve('vendor/cellfate-vis');
const result = spawnSync('pnpm', ['run', 'build'], {
  cwd: vendor,
  env: { ...process.env, VITESSCE_DOCS_BASE_URL: base + 'visualization/' },
  stdio: 'inherit',
});
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);
const output = resolve('public/visualization');
await rm(output, { recursive: true, force: true });
await cp(resolve(vendor, 'sites/docs/dist-root'), output, { recursive: true });
