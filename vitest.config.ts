import { defineConfig } from 'vitest/config';
import { sharedViteConfig } from './config/vite-shared';

export default defineConfig({
  ...sharedViteConfig,
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./tests/setup.ts'],
    include: [
      'tests/unit/**/*.test.{ts,tsx}',
      'tests/server/**/*.test.ts',
      'tests/components/**/*.test.tsx',
    ],
    exclude: ['tests/e2e/**', 'node_modules/**', 'dist/**'],
    css: false,
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['shared/**', 'server/**', 'src/lib/**', 'src/store/**'],
      exclude: ['shared/types.ts', 'shared/data/demo.ts', 'server/index.ts', '**/*.d.ts'],
      thresholds: {
        statements: 90,
        branches: 85,
        functions: 90,
        lines: 90,
      },
    },
  },
});
