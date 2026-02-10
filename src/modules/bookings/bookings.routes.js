import express from 'express';
import * as bookingsController from './bookings.controller.js';
import { validate } from '../../middlewares/validation.middleware.js';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { authorize } from '../../middlewares/authorization.middleware.js';
import { createBookingSchema, queryBookingsSchema } from './bookings.types.js';

const router = express.Router();

/**
 * @route   POST /api/bookings
 * @desc    Create new booking
 * @access  Private (Attendee only)
 */
router.post(
  '/',
  authenticate,
  authorize('attendee'),
  validate(createBookingSchema),
  bookingsController.createBooking
);

/**
 * @route   GET /api/bookings/my/bookings
 * @desc    Get attendee's bookings
 * @access  Private (Attendee only)
 */
router.get(
  '/my/bookings',
  authenticate,
  authorize('attendee'),
  validate(queryBookingsSchema, 'query'),
  bookingsController.getMyBookings
);

/**
 * @route   GET /api/bookings/organizer/bookings
 * @desc    Get bookings for organizer's events
 * @access  Private (Organizer only)
 */
router.get(
  '/organizer/bookings',
  authenticate,
  authorize('organizer'),
  validate(queryBookingsSchema, 'query'),
  bookingsController.getEventBookings
);

/**
 * @route   GET /api/bookings/:id
 * @desc    Get single booking
 * @access  Private (Attendee or Event Organizer)
 */
router.get('/:id', authenticate, bookingsController.getBooking);

/**
 * @route   PATCH /api/bookings/:id/cancel
 * @desc    Cancel booking
 * @access  Private (Attendee only - own bookings)
 */
router.patch(
  '/:id/cancel',
  authenticate,
  authorize('attendee'),
  bookingsController.cancelBooking
);

export default router;
