import { defineConfig } from 'vite';

/**
 * Автономная сборка: открывается из файла двойным щелчком, без сервера.
 * Один скрипт без модулей (file:// не загружает ES-модули) и относительные пути.
 * Папка назначения задаётся переменной OUT_DIR.
 */
export default defineConfig({
  base: './',
  build: {
    outDir: process.env.OUT_DIR ?? 'versions/latest',
    emptyOutDir: true,
    modulePreload: false,
    rollupOptions: {
      output: { format: 'iife', inlineDynamicImports: true, entryFileNames: 'app.js', assetFileNames: 'assets/[name][extname]' },
    },
  },
  plugins: [
    {
      name: 'classic-script',
      // Vite всегда ставит type="module"; для file:// нужен обычный скрипт
      transformIndexHtml: {
        order: 'post',
        handler: (html) => html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/, '<script defer src="$1"></script>').replace(/ crossorigin/g, ''),
      },
    },
  ],
});
