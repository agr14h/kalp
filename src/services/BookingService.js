const Booking = require('../models/Booking');
const Ticket = require('../models/Ticket');
const Event = require('../models/Event');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { generateQRCode, generateQRString } = require('../utils/qrCodeUtils');
const { v4: uuidv4 } = require('uuid');

class BookingService {
  async createBooking(bookingData, userId) {
    const { eventId, numberOfTickets, ticketType, specialRequests } = bookingData;

    // Get event
    const event = await Event.findById(eventId);
    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (event.status === 'cancelled') {
      throw new AppError('This event has been cancelled', 400);
    }

    // Get current pricing tier
    const pricingTier = event.getCurrentPricingTier();
    if (!pricingTier) {
      throw new AppError('Event is sold out', 400);
    }

    if (ticketType !== pricingTier.type) {
      throw new AppError(`This ticket type is not available. Current: ${pricingTier.type}`, 400);
    }

    // Check availability
    const availableTickets = pricingTier.quantity - pricingTier.sold;
    if (numberOfTickets > availableTickets) {
      throw new AppError(
        `Only ${availableTickets} tickets available for ${ticketType}`,
        400
      );
    }

    // Calculate amount
    const subtotal = pricingTier.price * numberOfTickets;
    const taxes = Math.round(subtotal * 0.08 * 100) / 100; // 8% tax
    const fees = Math.round(subtotal * 0.03 * 100) / 100; // 3% platform fee
    const totalAmount = subtotal + taxes + fees;

    // Create booking
    const booking = await Booking.create({
      user: userId,
      event: eventId,
      numberOfTickets,
      bookingDetails: {
        ticketType,
        pricePerTicket: pricingTier.price,
        subtotal,
        taxes,
        fees,
      },
      totalAmount,
      specialRequests,
      paymentStatus: 'pending',
      bookingStatus: 'pending',
    });

    // Create tickets with QR codes
    const tickets = [];
    for (let i = 0; i < numberOfTickets; i++) {
      const qrCodeData = {
        ticketId: uuidv4(),
        eventId: eventId.toString(),
        userId: userId.toString(),
      };

      const { qrString, qrImage } = await generateQRCode(qrCodeData);

      const ticket = await Ticket.create({
        user: userId,
        event: eventId,
        booking: booking._id,
        ticketType,
        quantity: 1,
        price: pricingTier.price,
        qrCode: qrString,
        qrCodeImage: qrImage,
        status: 'booked',
      });

      tickets.push(ticket);
    }

    // Update booking with tickets
    booking.tickets = tickets.map((t) => t._id);
    await booking.save();

    // Update event
    pricingTier.sold += numberOfTickets;
    event.ticketsSold += numberOfTickets;
    event.attendeeCount += numberOfTickets;
    
    // Update popularity
    event.popularity = (event.ticketsSold / event.totalTickets) * 100;
    await event.save();

    // Add to user's booked events
    await User.findByIdAndUpdate(userId, { $addToSet: { bookedEvents: eventId } });

    return await booking.populate([
      { path: 'user', select: 'name email' },
      { path: 'event', select: 'title venue location' },
      { path: 'tickets' },
    ]);
  }

  async getBooking(bookingId, userId) {
    const booking = await Booking.findById(bookingId)
      .populate([
        { path: 'user', select: 'name email' },
        { path: 'event', select: 'title venue location dateTime' },
        { path: 'tickets' },
      ]);

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.user._id.toString() !== userId) {
      throw new AppError('You can only view your own bookings', 403);
    }

    return booking;
  }

  async getUserBookings(userId, filters = {}) {
    const query = { user: userId };

    if (filters.status) {
      query.bookingStatus = filters.status;
    }

    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(50, filters.limit || 10);
    const skip = (page - 1) * limit;

    const bookings = await Booking.find(query)
      .populate([
        { path: 'event', select: 'title venue location dateTime posterURL' },
        { path: 'tickets', select: 'qrCode status' },
      ])
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Booking.countDocuments(query);

    return {
      bookings,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async confirmPayment(bookingId, transactionId, paymentMethod = 'stripe') {
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.paymentStatus === 'completed') {
      throw new AppError('Payment already processed', 400);
    }

    // Update booking
    booking.paymentStatus = 'completed';
    booking.bookingStatus = 'confirmed';
    booking.transactionId = transactionId;
    booking.paymentMethod = paymentMethod;
    booking.confirmationEmail = true;
    await booking.save();

    // Update tickets to confirmed
    await Ticket.updateMany(
      { booking: bookingId },
      { status: 'booked' }
    );

    return await booking.populate([
      { path: 'user', select: 'name email' },
      { path: 'event', select: 'title venue location' },
      { path: 'tickets' },
    ]);
  }

  async cancelBooking(bookingId, userId) {
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.user.toString() !== userId) {
      throw new AppError('You can only cancel your own bookings', 403);
    }

    if (booking.bookingStatus === 'cancelled') {
      throw new AppError('Booking already cancelled', 400);
    }

    // Cancel tickets
    await Ticket.updateMany(
      { booking: bookingId },
      { status: 'cancelled' }
    );

    // Update booking
    booking.bookingStatus = 'cancelled';
    booking.cancellationReason = booking.cancellationReason || 'User requested';
    await booking.save();

    // Refund if payment was completed
    if (booking.paymentStatus === 'completed') {
      booking.paymentStatus = 'refunded';
      booking.refundedAmount = booking.totalAmount;
      booking.refundedAt = new Date();
      await booking.save();
    }

    // Update event
    const event = await Event.findById(booking.event);
    event.ticketsSold -= booking.numberOfTickets;
    event.attendeeCount = Math.max(0, event.attendeeCount - booking.numberOfTickets);
    event.popularity = (event.ticketsSold / event.totalTickets) * 100;
    await event.save();

    return booking;
  }
}

module.exports = new BookingService();
