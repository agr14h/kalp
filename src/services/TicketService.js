const Ticket = require('../models/Ticket');
const Booking = require('../models/Booking');
const Event = require('../models/Event');
const AppError = require('../utils/AppError');
const { parseQRCode } = require('../utils/qrCodeUtils');

class TicketService {
  async getTicket(ticketId, userId) {
    const ticket = await Ticket.findById(ticketId)
      .populate([
        { path: 'user', select: 'name email' },
        { path: 'event', select: 'title venue location dateTime' },
        { path: 'booking' },
      ]);

    if (!ticket) {
      throw new AppError('Ticket not found', 404);
    }

    if (ticket.user._id.toString() !== userId) {
      throw new AppError('You can only view your own tickets', 403);
    }

    return ticket;
  }

  async getUserTickets(userId, filters = {}) {
    const query = { user: userId };

    if (filters.status) {
      query.status = filters.status;
    }

    if (filters.eventId) {
      query.event = filters.eventId;
    }

    const page = Math.max(1, filters.page || 1);
    const limit = Math.min(100, filters.limit || 20);
    const skip = (page - 1) * limit;

    const tickets = await Ticket.find(query)
      .populate([
        { path: 'event', select: 'title venue location dateTime posterURL' },
        { path: 'booking', select: 'createdAt totalAmount' },
      ])
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Ticket.countDocuments(query);

    return {
      tickets,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async validateTicket(qrCode) {
    const ticket = await Ticket.findOne({ qrCode })
      .populate([
        { path: 'user', select: 'name email' },
        { path: 'event', select: 'title venue dateTime' },
      ]);

    if (!ticket) {
      throw new AppError('Invalid ticket', 400);
    }

    if (ticket.status === 'checked-in') {
      throw new AppError('Ticket already checked in', 400);
    }

    if (ticket.status === 'cancelled') {
      throw new AppError('Ticket has been cancelled', 400);
    }

    // Check event date
    const event = ticket.event;
    const now = new Date();
    const eventDate = new Date(event.dateTime);

    if (now < eventDate) {
      throw new AppError('Event has not started yet', 400);
    }

    return {
      valid: true,
      ticket: {
        id: ticket._id,
        user: {
          name: ticket.user.name,
          email: ticket.user.email,
        },
        event: {
          title: event.title,
          venue: event.venue,
          dateTime: event.dateTime,
        },
        status: ticket.status,
      },
    };
  }

  async checkInTicket(ticketId, checkedInBy) {
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      throw new AppError('Ticket not found', 404);
    }

    if (ticket.status === 'checked-in') {
      throw new AppError('Ticket already checked in', 400);
    }

    if (ticket.status !== 'booked') {
      throw new AppError('Only booked tickets can be checked in', 400);
    }

    ticket.status = 'checked-in';
    ticket.checkedInAt = new Date();
    ticket.checkedInBy = checkedInBy;
    await ticket.save();

    return ticket;
  }

  async transferTicket(ticketId, userId, transferToEmail) {
    const ticket = await Ticket.findById(ticketId);

    if (!ticket) {
      throw new AppError('Ticket not found', 404);
    }

    if (ticket.user.toString() !== userId) {
      throw new AppError('You can only transfer your own tickets', 403);
    }

    if (!ticket.isTransferable) {
      throw new AppError('This ticket cannot be transferred', 400);
    }

    if (ticket.status === 'checked-in') {
      throw new AppError('Cannot transfer a checked-in ticket', 400);
    }

    // Find user with email
    const User = require('../models/User');
    const transferTo = await User.findOne({ email: transferToEmail });

    if (!transferTo) {
      throw new AppError('User not found', 404);
    }

    if (transferTo._id.toString() === userId) {
      throw new AppError('Cannot transfer to yourself', 400);
    }

    // Update ticket
    ticket.user = transferTo._id;
    ticket.transferredTo = transferTo._id;
    ticket.transferredAt = new Date();
    ticket.isTransferable = false; // One-time transfer only
    await ticket.save();

    return ticket;
  }
}

module.exports = new TicketService();
