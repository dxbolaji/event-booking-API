import { Event } from '../../database/index.js';
import { getPaginationParams, calculatePaginationMeta } from '../../utils/pagination.util.js';

/**
 * Create a new event
 * @param {Object} eventData - Event data
 * @param {string} organizerId - Organizer user ID
 * @returns {Promise<Object>} Created event
 */
export const createEvent = async (eventData, organizerId) => {
  const event = await Event.create({
    ...eventData,
    organizer: organizerId,
  });

  await event.populate('organizer', 'name email');
  return event;
};

/**
 * Get all events with filters and pagination
 * @param {Object} query - Query parameters
 * @returns {Promise<Object>} Events with pagination
 */
export const getAllEvents = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  
  // Build filter
  const filter = {};
  
  if (query.status) {
    filter.status = query.status;
  }
  
  if (query.category) {
    filter.category = query.category;
  }
  
  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
      { location: { $regex: query.search, $options: 'i' } },
    ];
  }

  // Execute query
  const [events, total] = await Promise.all([
    Event.find(filter)
      .populate('organizer', 'name email')
      .sort({ date: 1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Event.countDocuments(filter),
  ]);

  const pagination = calculatePaginationMeta(total, page, limit);

  return { events, pagination };
};

/**
 * Get single event by ID
 * @param {string} eventId - Event ID
 * @returns {Promise<Object>} Event details
 */
export const getEventById = async (eventId) => {
  const event = await Event.findById(eventId)
    .populate('organizer', 'name email');

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  return event;
};

/**
 * Update event
 * @param {string} eventId - Event ID
 * @param {string} organizerId - Organizer user ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object>} Updated event
 */
export const updateEvent = async (eventId, organizerId, updateData) => {
  const event = await Event.findById(eventId);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  // Check ownership
  if (event.organizer.toString() !== organizerId.toString()) {
    const error = new Error('You are not authorized to update this event');
    error.statusCode = 403;
    throw error;
  }

  // Prevent capacity reduction below booked tickets
  if (updateData.capacity !== undefined) {
    const bookedTickets = event.capacity - event.availableTickets;
    if (updateData.capacity < bookedTickets) {
      const error = new Error(`Cannot reduce capacity below ${bookedTickets} (already booked tickets)`);
      error.statusCode = 400;
      throw error;
    }
    // Adjust availableTickets if capacity changes
    updateData.availableTickets = event.availableTickets + (updateData.capacity - event.capacity);
  }

  // Update event
  Object.assign(event, updateData);
  await event.save();
  await event.populate('organizer', 'name email');

  return event;
};

/**
 * Delete event
 * @param {string} eventId - Event ID
 * @param {string} organizerId - Organizer user ID
 * @returns {Promise<void>}
 */
export const deleteEvent = async (eventId, organizerId) => {
  const event = await Event.findById(eventId);

  if (!event) {
    const error = new Error('Event not found');
    error.statusCode = 404;
    throw error;
  }

  // Check ownership
  if (event.organizer.toString() !== organizerId.toString()) {
    const error = new Error('You are not authorized to delete this event');
    error.statusCode = 403;
    throw error;
  }

  // Check if event has bookings
  if (event.availableTickets < event.capacity) {
    const error = new Error('Cannot delete event with existing bookings. Please cancel the event instead.');
    error.statusCode = 400;
    throw error;
  }

  await event.deleteOne();
};

/**
 * Get events created by organizer
 * @param {string} organizerId - Organizer user ID
 * @param {Object} query - Query parameters
 * @returns {Promise<Object>} Organizer's events with pagination
 */
export const getOrganizerEvents = async (organizerId, query) => {
  const { page, limit, skip } = getPaginationParams(query);

  const filter = { organizer: organizerId };

  const [events, total] = await Promise.all([
    Event.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Event.countDocuments(filter),
  ]);

  const pagination = calculatePaginationMeta(total, page, limit);

  return { events, pagination };
};
