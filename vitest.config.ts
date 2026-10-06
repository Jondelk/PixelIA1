import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['packages/contracts/{src,tests}/**/*.test.ts', 'apps/api/{src,tests}/**/*.test.ts'],
    environment: 'node',
    clearMocks: true,
    restoreMocks: true,
    pool: 'forks',
    maxWorkers: 2,
  },
});
