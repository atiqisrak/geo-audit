import { defineConfig } from 'tsup';

export default defineConfig({
  entry: { cli: 'bin/geo-audit.ts' },
  format: ['esm'],
  target: 'node18',
  platform: 'node',
  clean: true,
  minify: false,
  sourcemap: false,
  banner: { js: '#!/usr/bin/env node' },
});
