import * as eventsService from './events.service.js';
import { successResponse, paginatedResponse } from '../../utils/response.util.js';

/**
 * Create new event
 * POST /api/events
 */
export const createEvent = async (req, res, next) => {
  try {
    const event = await eventsService.createEvent(req.body, req.user._id);
    return successResponse(res, 201, 'Event created successfully', event);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all events
 * GET /api/events
 */
export const getAllEvents = async (req, res, next) => {
  try {
    const { events, pagination } = await eventsService.getAllEvents(req.query);
    return paginatedResponse(res, 200, 'Events retrieved successfully', events, pagination);
  } catch (error) {
    next(error);
  }
};

/**
 * Get single event
 * GET /api/events/:id
 */
export const getEvent = async (req, res, next) => {
  try {
    const event = await eventsService.getEventById(req.params.id);
    return successResponse(res, 200, 'Event retrieved successfully', event);
  } catch (error) {
    next(error);
  }
};

/**
 * Update event
 * PUT /api/events/:id
 */
export const updateEvent = async (req, res, next) => {
  try {
    const event = await eventsService.updateEvent(req.params.id, req.user._id, req.body);
    return successResponse(res, 200, 'Event updated successfully', event);
  } catch (error) {
    next(error);
  }
};

/**
 * Delete event
 * DELETE /api/events/:id
 */
export const deleteEvent = async (req, res, next) => {
  try {
    await eventsService.deleteEvent(req.params.id, req.user._id);
    return successResponse(res, 200, 'Event deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * Get organizer's events
 * GET /api/events/my/events
 */
export const getMyEvents = async (req, res, next) => {
  try {
    const { events, pagination } = await eventsService.getOrganizerEvents(req.user._id, req.query);
    return paginatedResponse(res, 200, 'Your events retrieved successfully', events, pagination);
  } catch (error) {
    next(error);
  }
};
