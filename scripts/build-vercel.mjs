#!/usr/bin/env node
/**
 * Bundle the API serverless function into a single file so Vercel
 * can run it without resolving ../src at runtime.
 */
import * as esbuild from 'esbuild';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

await esbuild.build({
  entryPoints: [path.join(root, 'api', 'index.ts')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  format: 'esm',
  outfile: path.join(root, 'api', 'index.js'),
  packages: 'external',
  sourcemap: false,
  legalComments: 'none',
}).catch(() => process.exit(1));

console.log('Vercel API bundle: api/index.js');
