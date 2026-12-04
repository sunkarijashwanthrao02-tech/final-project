import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import type { UserConfig } from 'vite';

const resolvePath = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

/** Plugin and alias configuration shared by the Vite and Vitest configs. */
export const sharedViteConfig: Pick<UserConfig, 'plugins' | 'resolve'> = {
  plugins: [react()],
  resolve: {
    alias: {
      '@': resolvePath('../src'),
      '@shared': resolvePath('../shared'),
    },
  },
};
