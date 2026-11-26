import { defineConfig } from 'tsup';

const shared = {
  format: ['cjs', 'esm'] as ('cjs' | 'esm')[],
  // The app's tsconfig enables `incremental`, which the DTS build rejects (TS5074).
  dts: { compilerOptions: { incremental: false } },
  external: ['react', 'react-dom'],
  minify: true,
  sourcemap: true,
};

export default defineConfig([
  // Framework-agnostic calendar utilities: safe to import on the server.
  {
    ...shared,
    entry: { index: 'src/lib/bs-calendar/index.ts' },
    clean: true,
    treeshake: true,
  },
  // React components: bundlers drop module-level directives, so re-add
  // "use client" as a banner for Next.js App Router consumers. `treeshake`
  // stays off here because its Rollup pass strips the banner (esbuild still
  // tree-shakes the bundle).
  {
    ...shared,
    entry: { components: 'src/components/BSDatePicker/index.ts' },
    clean: false,
    banner: { js: '"use client";' },
  },
]);
