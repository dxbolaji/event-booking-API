import mongoose from 'mongoose';
import { Booking, Event } from '../../database/index.js';
import { getPaginationParams, calculatePaginationMeta } from '../../utils/pagination.util.js';

/**
 * Create a new booking (atomic operation)
 * @param {Object} bookingData - Booking data
 * @param {string} attendeeId - Attendee user ID
 * @returns {Promise<Object>} Created booking
 */
export const createBooking = async (bookingData, attendeeId) => {
  const { eventId, numberOfTickets } = bookingData;

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Find and lock the event document
    const event = await Event.findById(eventId).session(session);

    if (!event) {
      const error = new Error('Event not found');
      error.statusCode = 404;
      throw error;
    }

    // Validate event status
    if (event.status !== 'published') {
      const error = new Error('This event is not available for booking');
      error.statusCode = 400;
      throw error;
    }

    // Check if event date has passed
    if (new Date(event.date) < new Date()) {
      const error = new Error('Cannot book tickets for past events');
      error.statusCode = 400;
      throw error;
    }

    // Check ticket availability
    if (event.availableTickets < numberOfTickets) {
      const error = new Error(
        `Only ${event.availableTickets} tickets available. Cannot book ${numberOfTickets} tickets.`
      );
      error.statusCode = 400;
      throw error;
    }

    // Prevent organizer from booking their own event
    if (event.organizer.toString() === attendeeId.toString()) {
      const error = new Error('Organizers cannot book their own events');
      error.statusCode = 400;
      throw error;
    }

    // Calculate total amount
    const totalAmount = event.ticketPrice * numberOfTickets;

    // Create booking
    const [booking] = await Booking.create(
      [
        {
          event: eventId,
          attendee: attendeeId,
          numberOfTickets,
          totalAmount,
        },
      ],
      { session }
    );

    // Decrement available tickets atomically
    event.availableTickets -= numberOfTickets;
    await event.save({ session });

    // Commit transaction
    await session.commitTransaction();

    // Populate and return
    await booking.populate([
      { path: 'event', select: 'title date location ticketPrice' },
      { path: 'attendee', select: 'name email' },
    ]);

    return booking;
  } catch (error) {
    // Rollback on error
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * Get attendee's bookings
 * @param {string} attendeeId - Attendee user ID
 * @param {Object} query - Query parameters
 * @returns {Promise<Object>} Bookings with pagination
 */
export const getAttendeeBookings = async (attendeeId, query) => {
  const { page, limit, skip } = getPaginationParams(query);

  const filter = { attendee: attendeeId };

  if (query.status) {
    filter.status = query.status;
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('event', 'title date location ticketPrice status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  const pagination = calculatePaginationMeta(total, page, limit);

  return { bookings, pagination };
};

/**
 * Get single booking by ID
 * @param {string} bookingId - Booking ID
 * @param {string} userId - User ID (for authorization)
 * @returns {Promise<Object>} Booking details
 */
export const getBookingById = async (bookingId, userId) => {
  const booking = await Booking.findById(bookingId)
    .populate('event', 'title date location ticketPrice organizer')
    .populate('attendee', 'name email');

  if (!booking) {
    const error = new Error('Booking not found');
    error.statusCode = 404;
    throw error;
  }

  // Check authorization (attendee or event organizer)
  const isAttendee = booking.attendee._id.toString() === userId.toString();
  const isOrganizer = booking.event.organizer.toString() === userId.toString();

  if (!isAttendee && !isOrganizer) {
    const error = new Error('You are not authorized to view this booking');
    error.statusCode = 403;
    throw error;
  }

  return booking;
};

/**
 * Cancel booking (atomic operation)
 * @param {string} bookingId - Booking ID
 * @param {string} attendeeId - Attendee user ID
 * @returns {Promise<Object>} Cancelled booking
 */
export const cancelBooking = async (bookingId, attendeeId) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const booking = await Booking.findById(bookingId).session(session);

    if (!booking) {
      const error = new Error('Booking not found');
      error.statusCode = 404;
      throw error;
    }

    // Check ownership
    if (booking.attendee.toString() !== attendeeId.toString()) {
      const error = new Error('You are not authorized to cancel this booking');
      error.statusCode = 403;
      throw error;
    }

    // Check if already cancelled
    if (booking.status === 'cancelled') {
      const error = new Error('This booking has already been cancelled');
      error.statusCode = 400;
      throw error;
    }

    // Update booking status
    booking.status = 'cancelled';
    await booking.save({ session });

    // Return tickets to event (atomic)
    await Event.findByIdAndUpdate(
      booking.event,
      { $inc: { availableTickets: booking.numberOfTickets } },
      { session }
    );

    await session.commitTransaction();

    await booking.populate([
      { path: 'event', select: 'title date location' },
      { path: 'attendee', select: 'name email' },
    ]);

    return booking;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

/**
 * Get bookings for organizer's events
 * @param {string} organizerId - Organizer user ID
 * @param {Object} query - Query parameters
 * @returns {Promise<Object>} Bookings with pagination
 */
export const getEventBookings = async (organizerId, query) => {
  const { page, limit, skip } = getPaginationParams(query);

  // Find organizer's events
  const organizerEvents = await Event.find({ organizer: organizerId }).select('_id');
  const eventIds = organizerEvents.map((e) => e._id);

  const filter = { event: { $in: eventIds } };

  if (query.status) {
    filter.status = query.status;
  }

  const [bookings, total] = await Promise.all([
    Booking.find(filter)
      .populate('event', 'title date location')
      .populate('attendee', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Booking.countDocuments(filter),
  ]);

  const pagination = calculatePaginationMeta(total, page, limit);

  return { bookings, pagination };
};
