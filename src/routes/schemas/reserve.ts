export const reserveBodySchema = {
  type: 'object',
  required: ['user_id', 'seat_id'],
  properties: {
    user_id: { type: ['string', 'number'] },
    seat_id: { type: ['string', 'number'] },
  },
  additionalProperties: false,
};

export const reserveRouteSchema = {
  tags: ['Reservations'],
  summary: 'Reserve a seat',
  body: reserveBodySchema,
  response: {
    201: {
      type: 'object',
      properties: {
        success: { type: 'boolean', const: true },
        message: { type: 'string', const: 'Seat reserved' },
      },
      required: ['success', 'message'],
    },
    400: {
      type: 'object',
      properties: {
        success: { type: 'boolean', const: false },
        message: { type: 'string', const: 'Invalid payload' },
      },
      required: ['success', 'message'],
    },
    409: {
      type: 'object',
      properties: {
        success: { type: 'boolean', const: false },
        message: { type: 'string', const: 'Seat already reserved' },
      },
      required: ['success', 'message'],
    },
    500: {
      type: 'object',
      properties: {
        success: { type: 'boolean', const: false },
        message: { type: 'string', const: 'Internal server error' },
      },
      required: ['success', 'message'],
    },
  },
};
