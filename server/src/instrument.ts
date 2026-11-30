import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import * as Sentry from '@sentry/node';
import { nodeProfilingIntegration } from '@sentry/profiling-node';

// Load env vars before initializing Sentry so DSN/env/release overrides apply immediately
dotenv.config();
const fallbackEnvPaths = [
  path.resolve(__dirname, '../../.env'),
  path.resolve(__dirname, '../.env'),
];
for (const envPath of fallbackEnvPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
  }
}

const SERVER_SENTRY_DSN =
  'https://4e2332a1ff59014cef5c502f018c11f3@o4512450073722880.ingest.de.sentry.io/4512520923643984';

const isProduction = process.env.NODE_ENV === 'production';

Sentry.init({
  dsn: process.env.SENTRY_DSN || SERVER_SENTRY_DSN,
  environment: process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || 'development',
  release: process.env.SENTRY_RELEASE || undefined,
  integrations: [nodeProfilingIntegration()],
  tracesSampleRate: isProduction ? 0.2 : 1.0,
  profileSessionSampleRate: isProduction ? 0.2 : 1.0,
  profileLifecycle: 'trace',
});
