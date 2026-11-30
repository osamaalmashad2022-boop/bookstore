import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { sentryVitePlugin } from '@sentry/bundler-plugins/vite';

export default defineConfig(({ command, mode }) => {
  const currentDir = path.dirname(fileURLToPath(import.meta.url));
  const rootEnv = loadEnv(mode, path.resolve(currentDir, '..'), '');
  const clientEnv = loadEnv(mode, currentDir, '');
  const authToken =
    clientEnv.SENTRY_AUTH_TOKEN ||
    rootEnv.SENTRY_AUTH_TOKEN ||
    process.env.SENTRY_AUTH_TOKEN;

  const shouldUploadSourcemaps = command === 'build' && Boolean(authToken);

  return {
    plugins: shouldUploadSourcemaps
      ? [
          react(),
          sentryVitePlugin({
            org: 'donatella',
            project: 'bookstore-client',
            authToken,
            telemetry: false,
            sourcemaps: {
              filesToDeleteAfterUpload: ['./dist/**/*.map'],
            },
          }),
        ]
      : [react()],
    build: {
      sourcemap: shouldUploadSourcemaps ? 'hidden' : false,
    },
    server: {
      host: true,
      port: 5173,
      proxy: {
        '/api': {
          target: 'http://127.0.0.1:5000',
          changeOrigin: true,
        },
      },
    },
  };
});
