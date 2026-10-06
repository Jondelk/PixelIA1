import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { healthResponseSchema, readyResponseSchema } from '@pixel/contracts';

const apiPort = 4100;
const webPort = 5180;
const apiUrl = 'http://127.0.0.1:' + apiPort;
const webUrl = 'http://127.0.0.1:' + webPort;
const requireWeb = createRequire(new URL('../apps/web/package.json', import.meta.url));
const viteCli = resolve(dirname(requireWeb.resolve('vite/package.json')), 'bin/vite.js');
const children = [];
const environment = {
  ...process.env,
  NODE_ENV: 'test',
  HOST: '127.0.0.1',
  PORT: String(apiPort),
  WEB_ORIGIN: webUrl,
  API_PROXY_TARGET: apiUrl,
};
const start = (args, cwd) => {
  const child = spawn(process.execPath, args, { cwd, env: environment, stdio: 'inherit' });
  children.push(child);
  child.on('error', () => { process.exitCode = 1; });
  return child;
};

async function waitFor(url) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (children.some((child) => child.exitCode !== null)) throw new Error('A smoke-test process stopped');
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(1_000) });
      if (response.ok) return response;
    } catch { /* Wait for bounded server startup. */ }
    await new Promise((done) => setTimeout(done, 150));
  }
  throw new Error('Smoke-test startup timed out');
}

async function stop(child) {
  if (child.exitCode !== null) return;
  await new Promise((done) => {
    const timer = setTimeout(() => { child.kill('SIGKILL'); done(); }, 5_000);
    child.once('exit', () => { clearTimeout(timer); done(); });
    child.kill('SIGTERM');
  });
}

try {
  start(['apps/api/dist/server.js'], process.cwd());
  start([viteCli, 'preview', '--host', '127.0.0.1', '--port', String(webPort), '--strictPort'], resolve('apps/web'));
  const health = await waitFor(apiUrl + '/api/health');
  healthResponseSchema.parse(await health.json());
  const ready = await waitFor(apiUrl + '/api/ready');
  readyResponseSchema.parse(await ready.json());
  const page = await waitFor(webUrl + '/dashboard');
  const html = await page.text();
  if (!html.includes('id="root"') || !html.includes('type="module"')) throw new Error('Built frontend HTML is missing its app entrypoint');
  const proxied = await waitFor(webUrl + '/api/health');
  healthResponseSchema.parse(await proxied.json());
  console.log('SMOKE_OK: built API, MongoDB, frontend and proxy are running');
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Smoke test failed');
  process.exitCode = 1;
} finally {
  await Promise.all(children.map(stop));
}
