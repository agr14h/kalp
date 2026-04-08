const Event = require('../models/Event');
const Booking = require('../models/Booking');

class AnalyticsService {
  /**
   * Get organizer dashboard statistics
   */
  async getOrganizerDashboard(organizerId) {
    // Total events created
    const totalEvents = await Event.countDocuments({ organizer: organizerId });

    // Events by status
    const eventsByStatus = await Event.aggregate([
      { $match: { organizer: organizerId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    // Total revenue
    const revenueData = await Booking.aggregate([
      {
        $lookup: {
          from: 'events',
          localField: 'event',
          foreignField: '_id',
          as: 'eventData',
        },
      },
      {
        $match: {
          'eventData.organizer': organizerId,
          paymentStatus: 'completed',
        },
      },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalBookings: { $sum: 1 },
        },
      },
    ]);

    const totalRevenue = revenueData[0]?.totalRevenue || 0;
    const totalBookings = revenueData[0]?.totalBookings || 0;

    // Latest bookings
    const latestBookings = await Booking.find()
      .populate([
        { path: 'event', match: { organizer: organizerId }, select: 'title' },
        { path: 'user', select: 'name email' },
      ])
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return {
      totalEvents,
      eventsByStatus: Object.fromEntries(eventsByStatus.map((s) => [s._id, s.count])),
      totalRevenue,
      totalBookings,
      averageRevenuePerEvent: totalEvents > 0 ? (totalRevenue / totalEvents).toFixed(2) : 0,
      latestBookings: latestBookings.filter((b) => b.event),
    };
  }

  /**
   * Get platform-wide statistics
   */
  async getPlatformStats() {
    const totalEvents = await Event.countDocuments({ isPublished: true });
    const totalBookings = await Booking.countDocuments();
    const totalRevenue = await Booking.aggregate([
      { $match: { paymentStatus: 'completed' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]);

    const upcomingEvents = await Event.countDocuments({
      isPublished: true,
      status: 'upcoming',
      dateTime: { $gte: new Date() },
    });

    const ongoingEvents = await Event.countDocuments({
      isPublished: true,
      status: 'ongoing',
    });

    return {
      totalEvents,
      upcomingEvents,
      ongoingEvents,
      totalBookings,
      totalRevenue: totalRevenue[0]?.total || 0,
      averageBookingsPerEvent: totalEvents > 0 ? (totalBookings / totalEvents).toFixed(2) : 0,
    };
  }

  /**
   * Get event performance metrics
   */
  async getEventMetrics(eventId) {
    const event = await Event.findById(eventId);
    if (!event) throw new Error('Event not found');

    const bookings = await Booking.find({ event: eventId });
    const totalRevenue = bookings
      .filter((b) => b.paymentStatus === 'completed')
      .reduce((sum, b) => sum + b.totalAmount, 0);

    const bookingsTrend = await Booking.aggregate([
      { $match: { event: eventId } },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          count: { $sum: 1 },
          revenue: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'completed'] }, '$totalAmount', 0] },
          },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    return {
      eventId: event._id,
      title: event.title,
      totalTickets: event.totalTickets,
      ticketsSold: event.ticketsSold,
      availableTickets: event.availableTickets,
      occupancyPercentage: event.occupancyPercentage,
      totalRevenue,
      totalBookings: bookings.length,
      completedBookings: bookings.filter((b) => b.bookingStatus === 'confirmed').length,
      cancelledBookings: bookings.filter((b) => b.bookingStatus === 'cancelled').length,
      averageTicketsPerBooking: bookings.length > 0 ? (
        bookings.reduce((sum, b) => sum + b.numberOfTickets, 0) / bookings.length
      ).toFixed(2) : 0,
      bookingsTrend,
    };
  }
}

module.exports = new AnalyticsService();
