// Drives the dev-only render harness in headless Edge to capture every 3D/2D asset.
// Usage: node scripts/render-assets.mjs [--filter=substr1,substr2] [--out=.render-output]
import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const m = a.match(/^--([^=]+)=?(.*)$/);
    return m ? [m[1], m[2] || '1'] : [a, '1'];
  })
);
const filters = (args.filter || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
const outDir = path.resolve(args.out || '.render-output');
const port = Number(args.port || 5177);
const base = `http://127.0.0.1:${port}`;

await mkdir(outDir, { recursive: true });

async function waitForServer(url, timeoutMs = 60000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(url);
      if (r.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error('Vite server did not become ready at ' + url);
}

const vite = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1', '--bypass-lock'], {
  stdio: ['ignore', 'pipe', 'pipe'],
  shell: process.platform === 'win32',
});
let viteLog = '';
vite.stdout.on('data', (d) => (viteLog += d.toString()));
vite.stderr.on('data', (d) => (viteLog += d.toString()));

let browser;
try {
  await waitForServer(`${base}/render.html`);
  browser = await chromium.launch({
    channel: 'msedge',
    headless: true,
    args: [
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
      '--disable-gpu-sandbox',
      '--hide-scrollbars',
      '--force-color-profile=srgb',
    ],
  });
  const context = await browser.newContext({ deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  page.on('pageerror', (err) => errors.push(String(err)));
  await page.goto(`${base}/render.html`, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.__meta === 'function', null, { timeout: 60000 });
  const meta = await page.evaluate(() => window.__meta());
  await writeFile(path.join(outDir, 'meta.json'), JSON.stringify(meta, null, 2));

  const todo = filters.length ? meta.filter((m) => filters.some((f) => (m.id + ' ' + m.file + ' ' + m.dir).toLowerCase().includes(f))) : meta;
  console.log(`Rendering ${todo.length} / ${meta.length} specs on port ${port}`);
  const started = Date.now();
  for (const spec of todo) {
    const t0 = Date.now();
    await page.setViewportSize({ width: spec.width, height: spec.height });
    await page.evaluate((id) => window.__render(id), spec.id);
    await page.waitForTimeout(60);
    const title = await page.title();
    if (title.startsWith('RENDER_ERROR')) {
      throw new Error(`${spec.id}: ${title}`);
    }
    const shot = await page.screenshot({ omitBackground: spec.format === 'png', type: 'png' });
    await writeFile(path.join(outDir, `${spec.id}.png`), shot);
    console.log(`  ✓ ${spec.id} (${spec.width}x${spec.height}) ${Date.now() - t0}ms${errors.length ? ' [console errors: ' + errors.length + ']' : ''}`);
    if (errors.length) {
      console.log('    ' + errors.slice(0, 3).join('\n    '));
      errors.length = 0;
    }
  }
  console.log(`Done in ${((Date.now() - started) / 1000).toFixed(1)}s -> ${outDir}`);
} catch (err) {
  console.error('RENDER FAILED:', err.message);
  if (viteLog) console.error(viteLog.slice(-1500));
  process.exitCode = 1;
} finally {
  if (browser) await browser.close();
  try {
    if (process.platform === 'win32') spawn('taskkill', ['/pid', String(vite.pid), '/T', '/F'], { stdio: 'ignore' });
    else vite.kill('SIGTERM');
  } catch {
    // ignore
  }
}
process.exit(process.exitCode || 0);
