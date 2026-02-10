import Joi from 'joi';

/**
 * Create booking validation schema
 */
export const createBookingSchema = Joi.object({
  eventId: Joi.string().regex(/^[0-9a-fA-F]{24}$/).required().messages({
    'string.pattern.base': 'Invalid event ID format',
  }),
  numberOfTickets: Joi.number().integer().min(1).max(10).required().messages({
    'number.min': 'Must book at least 1 ticket',
    'number.max': 'Cannot book more than 10 tickets per booking',
  }),
});

/**
 * Query bookings validation schema
 */
export const queryBookingsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.string().valid('confirmed', 'cancelled'),
});
