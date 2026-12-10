#!/usr/bin/env node
/**
 * Bundle the Express app into api/index.js for Vercel.
 * A single file avoids Node ESM "Cannot find module ./routes/foo" resolution failures.
 */
import * as esbuild from 'esbuild';
import { mkdirSync, writeFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const outFile = join(root, 'api', 'index.js');

mkdirSync(join(root, 'api'), { recursive: true });

await esbuild.build({
  entryPoints: [join(root, 'src', 'index.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  outfile: outFile,
  packages: 'external',
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'info',
}).catch(() => process.exit(1));

// Ensure this folder is treated as CommonJS even though package.json has "type": "module"
writeFileSync(
  join(root, 'api', 'package.json'),
  `${JSON.stringify({ type: 'commonjs' }, null, 2)}\n`,
);

console.log('Vercel API bundle:', outFile);
