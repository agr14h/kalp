const Event = require('../models/Event');
const AppError = require('../utils/AppError');
const { buildNearbyQuery } = require('../utils/geoUtils');

class EventService {
  async createEvent(eventData, organizerId) {
    try {
      const event = await Event.create({
        ...eventData,
        organizer: organizerId,
      });

      return await event.populate('organizer', 'name email avatar');
    } catch (error) {
      if (error.name === 'ValidationError') {
        const messages = Object.values(error.errors)
          .map((err) => err.message)
          .join(', ');
        throw new AppError(messages, 400);
      }
      throw error;
    }
  }

  async getEventById(eventId) {
    const event = await Event.findById(eventId)
      .populate('organizer', 'name email avatar bio socialLinks')
      .lean();

    if (!event) {
      throw new AppError('Event not found', 404);
    }

    return event;
  }

  async updateEvent(eventId, organizerId, updateData) {
    const event = await Event.findById(eventId);

    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (event.organizer.toString() !== organizerId) {
      throw new AppError('You can only update your own events', 403);
    }

    // Update allowed fields
    const allowedFields = [
      'title',
      'description',
      'posterURL',
      'venue',
      'location',
      'dateTime',
      'endDateTime',
      'pricingTiers',
      'tags',
      'isAccessible',
      'isEco',
      'cancellationPolicy',
      'termsAndConditions',
      'socialLinks',
    ];

    allowedFields.forEach((field) => {
      if (updateData.hasOwnProperty(field)) {
        event[field] = updateData[field];
      }
    });

    await event.save();
    return event.populate('organizer', 'name email avatar');
  }

  async deleteEvent(eventId, organizerId) {
    const event = await Event.findById(eventId);

    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (event.organizer.toString() !== organizerId) {
      throw new AppError('You can only delete your own events', 403);
    }

    // Soft delete
    event.status = 'cancelled';
    event.isPublished = false;
    await event.save();

    return { success: true, message: 'Event deleted successfully' };
  }

  async listEvents(filters = {}) {
    let query = { isPublished: true, status: { $ne: 'cancelled' } };

    // Filter by search
    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
      ];
    }

    // Filter by category
    if (filters.category) {
      query.category = filters.category;
    }

    // Filter by date range
    if (filters.startDate) {
      query.dateTime = { $gte: new Date(filters.startDate) };
    }
    if (filters.endDate) {
      query.dateTime = { ...query.dateTime, $lte: new Date(filters.endDate) };
    }

    // Filter by price range
    if (filters.minPrice || filters.maxPrice) {
      query['pricingTiers.regular.price'] = {};
      if (filters.minPrice) query['pricingTiers.regular.price'].$gte = filters.minPrice;
      if (filters.maxPrice) query['pricingTiers.regular.price'].$lte = filters.maxPrice;
    }

    // Pagination
    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(100, filters.limit || 20);
    const skip = (page - 1) * limit;

    const events = await Event.find(query)
      .populate('organizer', 'name email avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Event.countDocuments(query);

    return {
      events,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getNearbyEvents(coordinates, radiusKm = 50, filters = {}) {
    const query = {
      ...buildNearbyQuery(coordinates, radiusKm),
      isPublished: true,
      status: { $ne: 'cancelled' },
    };

    if (filters.category) {
      query.category = filters.category;
    }

    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, filters.limit || 20);
    const skip = (page - 1) * limit;

    const events = await Event.find(query)
      .populate('organizer', 'name email avatar')
      .sort({ dateTime: 1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Event.countDocuments(query);

    return {
      events,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async getTrendingEvents(limit = 10) {
    return await Event.find({ isPublished: true, status: { $ne: 'cancelled' } })
      .populate('organizer', 'name email avatar')
      .sort({ popularity: -1, ticketsSold: -1 })
      .limit(limit)
      .lean();
  }

  async getFeaturedEvents(limit = 10) {
    return await Event.find({ isPublished: true, isFeatured: true, status: { $ne: 'cancelled' } })
      .populate('organizer', 'name email avatar')
      .limit(limit)
      .lean();
  }

  async getOrganizerEvents(organizerId, filters = {}) {
    const query = { organizer: organizerId };

    if (filters.status) {
      query.status = filters.status;
    }

    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, filters.limit || 20);
    const skip = (page - 1) * limit;

    const events = await Event.find(query)
      .sort({ dateTime: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Event.countDocuments(query);

    return {
      events,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async updateEventView(eventId) {
    await Event.findByIdAndUpdate(eventId, { $inc: { views: 1 } });
  }

  async getEventStats(eventId, organizerId) {
    const event = await Event.findById(eventId);

    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (event.organizer.toString() !== organizerId) {
      throw new AppError('You can only view stats for your own events', 403);
    }

    return {
      totalTickets: event.totalTickets,
      ticketsSold: event.ticketsSold,
      availableTickets: event.totalTickets - event.ticketsSold,
      revenue: event.pricingTiers.regular.price * event.ticketsSold,
      views: event.views,
      ratings: event.ratings,
      reviewCount: event.reviewCount,
      occupancyPercentage: event.occupancyPercentage,
    };
  }
}

module.exports = new EventService();
