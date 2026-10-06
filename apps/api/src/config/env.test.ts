import { describe, expect, it } from 'vitest';
import { loadEnv } from './env.js';
const mongodb = 'mongodb://127.0.0.1:27017/pixel';
describe('environment validation', () => {
  it('validates defaults and ignores operating-system variables', () => {
    expect(loadEnv({ MONGODB_URI: mongodb, PATH: '/system/path' })).toEqual({
      NODE_ENV: 'development', PORT: 4000, HOST: '127.0.0.1', MONGODB_URI: mongodb, WEB_ORIGIN: ['http://localhost:5173'],
    });
  });
  it('requires a MongoDB URI', () => {
    expect(() => loadEnv({})).toThrow();
    expect(() => loadEnv({ MONGODB_URI: 'https://example.com' })).toThrow();
  });
  it('normalizes and deduplicates an explicit origin allowlist', () => {
    expect(loadEnv({ MONGODB_URI: mongodb, WEB_ORIGIN: 'http://localhost:5173, https://pixel.example, http://localhost:5173' }).WEB_ORIGIN).toEqual(['http://localhost:5173', 'https://pixel.example']);
  });
  it.each(['*', 'null', 'https://pixel.example/path', 'https://pixel.example/', 'ftp://pixel.example', ''])('rejects unsafe origin %s', (origin) => {
    expect(() => loadEnv({ MONGODB_URI: mongodb, WEB_ORIGIN: origin })).toThrow();
  });
  it.each(['0', '65536', 'not-a-port'])('rejects invalid port %s', (port) => {
    expect(() => loadEnv({ MONGODB_URI: mongodb, PORT: port })).toThrow();
  });
});
