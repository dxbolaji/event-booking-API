import Joi from 'joi';

/**
 * Create event validation schema
 */
export const createEventSchema = Joi.object({
  title: Joi.string().min(3).max(200).trim().required(),
  description: Joi.string().max(2000).trim().required(),
  date: Joi.date().greater('now').required().messages({
    'date.greater': 'Event date must be in the future',
  }),
  location: Joi.string().trim().required(),
  capacity: Joi.number().integer().min(1).max(100000).required(),
  ticketPrice: Joi.number().min(0).required(),
  category: Joi.string()
    .valid('conference', 'workshop', 'concert', 'sports', 'festival', 'other')
    .default('other'),
});

/**
 * Update event validation schema
 */
export const updateEventSchema = Joi.object({
  title: Joi.string().min(3).max(200).trim(),
  description: Joi.string().max(2000).trim(),
  date: Joi.date().greater('now').messages({
    'date.greater': 'Event date must be in the future',
  }),
  location: Joi.string().trim(),
  capacity: Joi.number().integer().min(1).max(100000),
  ticketPrice: Joi.number().min(0),
  category: Joi.string().valid('conference', 'workshop', 'concert', 'sports', 'festival', 'other'),
  status: Joi.string().valid('draft', 'published', 'cancelled'),
}).min(1);

/**
 * Query events validation schema
 */
export const queryEventsSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  status: Joi.string().valid('draft', 'published', 'cancelled', 'completed'),
  category: Joi.string().valid('conference', 'workshop', 'concert', 'sports', 'festival', 'other'),
  search: Joi.string().trim(),
});
