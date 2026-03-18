export const reserveBodySchema = {
  type: 'object',
  required: ['user_id', 'seat_id'],
  properties: {
    user_id: { type: ['string', 'number'] },
    seat_id: { type: ['string', 'number'] },
  },
  additionalProperties: false,
};
