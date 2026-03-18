import { FastifyInstance } from 'fastify';
import { ReserveBody } from '../types/reserve';
import { reserveSeat } from '../services/reserveSeat';
import { reserveBodySchema } from './schemas/reserve';

export async function reserveRoute(app: FastifyInstance): Promise<void> {
  app.post<{ Body: ReserveBody }>(
    '/reserve',
    {
      schema: {
        body: reserveBodySchema,
      },
    },
    async (request, reply) => {
      const { user_id, seat_id } = request.body;

      const seatId = String(seat_id).trim();
      const userId = String(user_id).trim();

      if (!seatId || !userId) {
        return reply.status(400).send({ success: false, message: 'Invalid payload' });
      }

      const result = await reserveSeat(seatId, userId);

      if (result.success) {
        return reply.status(201).send({ success: true, message: 'Seat reserved' });
      }

      if (result.conflict) {
        return reply.status(409).send({ success: false, message: 'Seat already reserved' });
      }

      request.log.error(result.error, 'Unexpected error during reservation');
      return reply.status(500).send({ success: false, message: 'Internal server error' });
    },
  );
}
