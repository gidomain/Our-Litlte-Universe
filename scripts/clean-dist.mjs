// Drops working backups (copied from public/ by Vite) from the production build.
// The source folders in public/ are never touched; only dist/ output is cleaned.
import { readdirSync, rmSync } from 'node:fs';
import path from 'node:path';

const dist = path.resolve('dist');
let removed = 0;
for (const name of readdirSync(dist, { withFileTypes: true })) {
  if (name.isDirectory() && name.name.startsWith('_')) {
    rmSync(path.join(dist, name.name), { recursive: true, force: true });
    removed += 1;
  }
}
console.log(`clean-dist: removed ${removed} working backup folder(s) from dist/`);
