/**
 * Bundles the Express server into a single ESM file at dist/server/index.mjs.
 * Dependencies are bundled so the runtime image only needs Node.
 */
import { build } from 'esbuild';

const started = Date.now();

await build({
  entryPoints: ['server/index.ts'],
  outfile: 'dist/server/index.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  sourcemap: false,
  minify: true,
  legalComments: 'none',
  banner: {
    js: "import { createRequire as __createRequire } from 'node:module'; const require = __createRequire(import.meta.url);",
  },
  logLevel: 'info',
});

console.log(`Server bundle written in ${Date.now() - started}ms`);
