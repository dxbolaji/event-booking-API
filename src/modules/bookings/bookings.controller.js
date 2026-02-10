import * as bookingsService from './bookings.service.js';
import { successResponse, paginatedResponse } from '../../utils/response.util.js';

/**
 * Create new booking
 * POST /api/bookings
 */
export const createBooking = async (req, res, next) => {
  try {
    const booking = await bookingsService.createBooking(req.body, req.user._id);
    return successResponse(res, 201, 'Booking created successfully', booking);
  } catch (error) {
    next(error);
  }
};

/**
 * Get attendee's bookings
 * GET /api/bookings/my/bookings
 */
export const getMyBookings = async (req, res, next) => {
  try {
    const { bookings, pagination } = await bookingsService.getAttendeeBookings(
      req.user._id,
      req.query
    );
    return paginatedResponse(res, 200, 'Your bookings retrieved successfully', bookings, pagination);
  } catch (error) {
    next(error);
  }
};

/**
 * Get single booking
 * GET /api/bookings/:id
 */
export const getBooking = async (req, res, next) => {
  try {
    const booking = await bookingsService.getBookingById(req.params.id, req.user._id);
    return successResponse(res, 200, 'Booking retrieved successfully', booking);
  } catch (error) {
    next(error);
  }
};

/**
 * Cancel booking
 * PATCH /api/bookings/:id/cancel
 */
export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await bookingsService.cancelBooking(req.params.id, req.user._id);
    return successResponse(res, 200, 'Booking cancelled successfully', booking);
  } catch (error) {
    next(error);
  }
};

/**
 * Get bookings for organizer's events
 * GET /api/bookings/organizer/bookings
 */
export const getEventBookings = async (req, res, next) => {
  try {
    const { bookings, pagination } = await bookingsService.getEventBookings(
      req.user._id,
      req.query
    );
    return paginatedResponse(
      res,
      200,
      'Event bookings retrieved successfully',
      bookings,
      pagination
    );
  } catch (error) {
    next(error);
  }
};
