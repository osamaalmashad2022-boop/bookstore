import './instrument';

// Defer loading Express until after Sentry.init() installs runtime hooks (keeps CJS export synchronous for api/index.js)
// eslint-disable-next-line @typescript-eslint/no-require-imports
const app = (require('./app') as typeof import('./app')).default;

export default app;
