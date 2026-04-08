const Event = require('../models/Event');
const Booking = require('../models/Booking');
const Review = require('../models/Review');
const User = require('../models/User');

class RecommendationService {
  /**
   * Generate recommendations for a user based on:
   * - User interests
   * - Past bookings
   * - Location proximity
   * - Event popularity
   */
  async getRecommendations(userId, limit = 10) {
    const user = await User.findById(userId);

    if (!user) {
      throw new Error('User not found');
    }

    // Get user's interests
    const userInterests = user.interests || [];

    // Get user's past events
    const userBookings = await Booking.find({ user: userId }).select('event');
    const bookedEventIds = userBookings.map((b) => b.event.toString());

    // Scoring function
    const calculateScore = (event) => {
      let score = 0;

      // Interest match
      if (userInterests.includes(event.category)) {
        score += 50;
      }

      // Already booked
      if (bookedEventIds.includes(event._id.toString())) {
        score -= 100;
      }

      // Popularity
      score += event.popularity || 0;

      // Rating
      if (event.ratings && event.ratings > 3) {
        score += event.ratings * 10;
      }

      // Location proximity (if user has location)
      if (user.location && user.location.coordinates) {
        const distance = this.calculateDistance(
          user.location.coordinates,
          event.location.coordinates
        );
        if (distance < 5) {
          // Within 5 km
          score += 30;
        } else if (distance < 20) {
          // Within 20 km
          score += 15;
        }
      }

      // Upcoming events bonus
      if (event.status === 'upcoming') {
        score += 10;
      }

      // Recently created bonus
      const daysOld = (Date.now() - new Date(event.createdAt)) / (1000 * 60 * 60 * 24);
      if (daysOld < 7) {
        score += 20;
      }

      return score;
    };

    // Get all events
    const allEvents = await Event.find({
      isPublished: true,
      status: { $ne: 'cancelled' },
      dateTime: { $gte: new Date() },
    })
      .populate('organizer', 'name')
      .lean();

    // Score and sort
    const scoredEvents = allEvents
      .map((event) => ({
        ...event,
        recommendationScore: calculateScore(event),
      }))
      .filter((event) => event.recommendationScore > 0)
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, limit);

    return scoredEvents;
  }

  /**
   * Get trending events based on bookings and views
   */
  async getTrendingEvents(limit = 10, timeframeHours = 24) {
    const cutoffDate = new Date(Date.now() - timeframeHours * 60 * 60 * 1000);

    // Get recent bookings
    const recentBookings = await Booking.find({
      createdAt: { $gte: cutoffDate },
    }).select('event');

    const eventBookingCounts = {};
    recentBookings.forEach((booking) => {
      const eventId = booking.event.toString();
      eventBookingCounts[eventId] = (eventBookingCounts[eventId] || 0) + 1;
    });

    // Get events and sort by booking count
    const events = await Event.find({
      isPublished: true,
      status: { $ne: 'cancelled' },
      dateTime: { $gte: new Date() },
    })
      .populate('organizer', 'name avatar')
      .lean();

    const trendingEvents = events
      .map((event) => ({
        ...event,
        recentBookings: eventBookingCounts[event._id.toString()] || 0,
      }))
      .sort((a, b) => b.recentBookings - a.recentBookings)
      .slice(0, limit);

    return trendingEvents;
  }

  /**
   * Get events similar to a given event
   */
  async getSimilarEvents(eventId, limit = 5) {
    const event = await Event.findById(eventId);

    if (!event) {
      throw new Error('Event not found');
    }

    const similarEvents = await Event.find({
      _id: { $ne: eventId },
      category: event.category,
      isPublished: true,
      status: { $ne: 'cancelled' },
      dateTime: { $gte: new Date() },
    })
      .populate('organizer', 'name avatar')
      .limit(limit)
      .lean();

    return similarEvents;
  }

  /**
   * Get events for friends (users who booked same events)
   */
  async getFriendsEventsRecommendations(userId, limit = 5) {
    // Get user's booked events
    const userBookings = await Booking.find({ user: userId }).select('event');
    const userEventIds = userBookings.map((b) => b.event.toString());

    // Find other users who booked same events
    const friendBookings = await Booking.find({
      event: { $in: userEventIds },
      user: { $ne: userId },
    })
      .select('user event')
      .lean();

    const friendIds = [...new Set(friendBookings.map((b) => b.user.toString()))];

    // Get events booked by friends (other than those already booked by user)
    const friendEvents = await Booking.find({
      user: { $in: friendIds },
      event: { $nin: userEventIds },
    })
      .select('event')
      .limit(limit)
      .lean();

    const friendEventIds = friendEvents.map((b) => b.event.toString());

    const events = await Event.find({
      _id: { $in: friendEventIds },
      isPublished: true,
      status: { $ne: 'cancelled' },
    })
      .populate('organizer', 'name avatar')
      .lean();

    return events;
  }

  /**
   * Calculate distance between two coordinates
   */
  calculateDistance(coord1, coord2) {
    const R = 6371; // Earth's radius in km
    const [lon1, lat1] = coord1;
    const [lon2, lat2] = coord2;

    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }
}

module.exports = new RecommendationService();
