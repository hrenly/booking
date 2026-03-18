import Fastify from 'fastify';
import { reserveRoute } from './routes/reserve';
import { logger } from './logger';

export function buildApp() {
  const app = Fastify({ logger });

  app.setErrorHandler((error, _request, reply) => {
    if (error.validation) {
      return reply.status(400).send({ success: false, message: 'Invalid payload' });
    }
    reply.log.error(error);
    return reply.status(500).send({ success: false, message: 'Internal server error' });
  });

  app.register(reserveRoute);

  return app;
}
