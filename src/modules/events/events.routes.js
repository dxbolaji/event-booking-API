import express from 'express';
import * as eventsController from './events.controller.js';
import { validate } from '../../middlewares/validation.middleware.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/authorization.middleware.js';
import { createEventSchema, updateEventSchema, queryEventsSchema } from './events.types.js';

const router = express.Router();

/**
 * @route   GET /api/events
 * @desc    Get all events (public)
 * @access  Public
 */
router.get('/', validate(queryEventsSchema, 'query'), eventsController.getAllEvents);

/**
 * @route   GET /api/events/my/events
 * @desc    Get organizer's events
 * @access  Private (Organizer only)
 */
router.get(
  '/my/events',
  authenticate,
  authorize('organizer'),
  eventsController.getMyEvents
);

/**
 * @route   GET /api/events/:id
 * @desc    Get single event
 * @access  Public
 */
router.get('/:id', eventsController.getEvent);

/**
 * @route   POST /api/events
 * @desc    Create new event
 * @access  Private (Organizer only)
 */
router.post(
  '/',
  authenticate,
  authorize('organizer'),
  validate(createEventSchema),
  eventsController.createEvent
);

/**
 * @route   PUT /api/events/:id
 * @desc    Update event
 * @access  Private (Organizer only - own events)
 */
router.put(
  '/:id',
  authenticate,
  authorize('organizer'),
  validate(updateEventSchema),
  eventsController.updateEvent
);

/**
 * @route   DELETE /api/events/:id
 * @desc    Delete event
 * @access  Private (Organizer only - own events)
 */
router.delete(
  '/:id',
  authenticate,
  authorize('organizer'),
  eventsController.deleteEvent
);

export default router;
