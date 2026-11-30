import * as Sentry from '@sentry/react';

const CLIENT_SENTRY_DSN =
  'https://2d53567a00b327bd173fdc2dcc5ae69e@o4512450073722880.ingest.de.sentry.io/4512520922923088';

Sentry.init({
  dsn: import.meta.env.VITE_SENTRY_DSN || CLIENT_SENTRY_DSN,
  environment: import.meta.env.VITE_SENTRY_ENVIRONMENT || import.meta.env.MODE,
  release: import.meta.env.VITE_SENTRY_RELEASE || undefined,
  integrations: [
    Sentry.browserTracingIntegration(),
    Sentry.replayIntegration(),
  ],
  tracesSampleRate: import.meta.env.PROD ? 0.2 : 1.0,
  tracePropagationTargets: ['localhost', /^\/api/],
  replaysSessionSampleRate: 0.1,
  replaysOnErrorSampleRate: 1.0,
});
