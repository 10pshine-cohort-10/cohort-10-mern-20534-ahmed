import pino from 'pino';

import { env } from '../config/env';

const LEVELS = { development: 'debug', test: 'silent', production: 'info' };

// removing sensitive paths from getting logged
export const REDACT_PATHS = [
  'password',
  'currentPassword',
  'newPassword',
  'passwordHash',
  'token',
  'req.headers.cookie',
  'req.headers.authorization',
  'res.headers["set-cookie"]',
];

export const logger = pino({
  level: LEVELS[env.NODE_ENV],
  redact: { paths: REDACT_PATHS, censor: 'path is redacted' },
  ...(env.NODE_ENV === 'development' && { transport: { target: 'pino-pretty' } }),
});
