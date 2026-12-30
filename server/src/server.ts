import { app } from './app';
import { env } from './config/env';
import { logger } from './lib/logger';

app.listen(env.PORT, (error) => {
  if (error) {
    logger.error({ err: error, port: env.PORT }, 'server.start_failed');
    process.exitCode = 1;
    return;
  }
  logger.info({ port: env.PORT }, 'server.started');
});
