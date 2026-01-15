import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/lib/bs-calendar/index.ts',
    components: 'src/components/BSDatePicker/index.ts',
  },
  format: ['cjs', 'esm'],
  dts: true,
  splitting: true,
  clean: true,
  external: ['react', 'react-dom'],
  treeshake: true,
  minify: true,
  sourcemap: true,
});
