import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  oxc: { jsx: { runtime: 'automatic' } },
  css: { postcss: { plugins: [] } },
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
    setupFiles: ['./tests/setup.ts'],
    restoreMocks: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html', 'json-summary'],
      include: [
        'src/lib/site-content.ts',
        'src/lib/downloads.ts',
        'src/lib/download-platform.ts',
        'src/lib/metadata.ts',
        'src/components/site/workspace-demo.tsx',
        'src/components/site/site-header.tsx',
        'src/components/site/footer-contact.tsx',
        'src/components/site/faq.tsx',
        'src/components/site/download-section.tsx',
        'src/components/site/macos-install-dialog.tsx',
      ],
      thresholds: {
        statements: 80,
        branches: 80,
        functions: 80,
        lines: 80,
      },
    },
  },
});
