import { defineConfig } from 'vite';

export default defineConfig({
  // Relative base so the build also works from sub-folders and static hosts.
  base: './',
  build: {
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        // Phaser is large; keep it in its own cacheable chunk.
        manualChunks: { phaser: ['phaser'] },
      },
    },
  },
  server: { host: true, port: 5173 },
});
