import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUI from '@fastify/swagger-ui';
import { reserveRoute } from './routes/reserve';
import { logger } from './logger';

export function buildApp() {
  const app = Fastify({ logger });

  app.register(swagger, {
    openapi: {
      info: {
        title: 'Concert Seat Booking API',
        version: '1.0.0',
        description: 'API for race-condition-safe seat reservation',
      },
    },
  });

  app.register(swaggerUI, {
    routePrefix: '/docs',
  });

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
