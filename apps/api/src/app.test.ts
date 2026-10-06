import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp, type AppOptions } from './app.js';
import type { LogEntry } from './lib/logger.js';

const webOrigin = 'http://localhost:5173';
function app(options: AppOptions = {}) { return createApp({ WEB_ORIGIN: [webOrigin] }, { logger: () => {}, ...options }); }
describe('API foundation', () => {
  it('returns exact health with a server-generated request ID', async () => {
    const response = await request(app()).get('/api/health').set('X-Request-Id', 'untrusted-client-value');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', service: 'pixel-api' });
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.headers['x-request-id']).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u);
    expect(response.headers['x-request-id']).not.toBe('untrusted-client-value');
  });
  it('logs metadata without query strings', async () => {
    const logs: LogEntry[] = [];
    await request(app({ logger: (entry) => { logs.push(entry); } })).get('/api/health?token=private-query-value');
    expect(logs).toEqual([expect.objectContaining({ event: 'http_request', method: 'GET', pathname: '/api/health', status: 200 })]);
    expect(JSON.stringify(logs)).not.toContain('private-query-value');
  });
  it('reports readiness and normalized database-unavailable errors', async () => {
    const ready = await request(app({ readiness: () => true })).get('/api/ready');
    expect(ready.status).toBe(200);
    expect(ready.body).toEqual({ status: 'ready', service: 'pixel-api', database: 'connected' });
    const unavailable = await request(app({ readiness: () => false })).get('/api/ready');
    expect(unavailable.status).toBe(503);
    expect(unavailable.body.error.code).toBe('DATABASE_NOT_READY');
    expect(unavailable.body.error.requestId).toBe(unavailable.headers['x-request-id']);
  });
  it('allows only exact configured origins', async () => {
    const allowed = await request(app()).get('/api/health').set('Origin', webOrigin);
    expect(allowed.status).toBe(200);
    expect(allowed.headers['access-control-allow-origin']).toBe(webOrigin);
    expect(allowed.headers['access-control-allow-credentials']).toBe('true');
    expect(allowed.headers['vary']).toContain('Origin');
    const rejected = await request(app()).get('/api/health').set('Origin', 'https://unknown.example');
    expect(rejected.status).toBe(403);
    expect(rejected.body.error.code).toBe('CORS_FORBIDDEN');
    expect(rejected.headers['access-control-allow-origin']).toBeUndefined();
    expect(rejected.headers['vary']).toContain('Origin');
  });
  it('answers configured CORS preflight', async () => {
    const response = await request(app()).options('/api/health').set('Origin', webOrigin).set('Access-Control-Request-Method', 'GET');
    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe(webOrigin);
  });
  it.each(['auth', 'companies', 'brand-dna', 'avatars', 'conversations', 'creative-memory'])('keeps %s empty with a normalized 404', async (module) => {
    const response = await request(app()).get('/api/v1/' + module);
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
    expect(response.body.error.requestId).toBe(response.headers['x-request-id']);
  });
  it('normalizes malformed JSON without echoing parser input', async () => {
    const response = await request(app()).post('/api/v1/auth/login').set('Content-Type', 'application/json').send('{"password":private-invalid-value');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('INVALID_JSON');
    expect(JSON.stringify(response.body)).not.toContain('private-invalid-value');
  });
  it('limits JSON payload size', async () => {
    const response = await request(app()).post('/api/v1/auth/login').send({ content: 'x'.repeat(140 * 1024) });
    expect(response.status).toBe(413);
    expect(response.body.error.code).toBe('PAYLOAD_TOO_LARGE');
  });
  it('hides unexpected errors from responses and request logs', async () => {
    const logs: LogEntry[] = [];
    const secret = 'mongodb://private-user:private-password@private-host/private-db';
    const response = await request(app({ readiness: () => { throw new Error(secret); }, logger: (entry) => { logs.push(entry); } })).get('/api/ready');
    expect(response.status).toBe(500);
    expect(response.body.error.code).toBe('INTERNAL_ERROR');
    expect(JSON.stringify(response.body)).not.toContain(secret);
    expect(JSON.stringify(logs)).not.toContain(secret);
    expect(logs).toEqual([expect.objectContaining({ status: 500, severity: 'error' })]);
  });
});
