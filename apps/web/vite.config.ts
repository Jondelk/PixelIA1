import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
const envDir = fileURLToPath(new URL('../../', import.meta.url));
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDir, '');
  const port = Number(env.VITE_PORT || '5173');
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('VITE_PORT debe ser un puerto entre 1 y 65535.');
  const target = env.API_PROXY_TARGET || 'http://127.0.0.1:4000';
  const proxyUrl = new URL(target);
  if (!['http:', 'https:'].includes(proxyUrl.protocol)) throw new Error('API_PROXY_TARGET debe usar HTTP o HTTPS.');
  const proxy = { '/api': { target, changeOrigin: true } };
  return { envDir, plugins: [react(), tailwindcss()],
    server: { host: '127.0.0.1', port, strictPort: true, proxy },
    preview: { host: '127.0.0.1', port: 4173, strictPort: true, proxy },
  };
});
