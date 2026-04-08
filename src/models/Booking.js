const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    event: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
    },
    tickets: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Ticket',
      },
    ],
    numberOfTickets: {
      type: Number,
      required: true,
      min: 1,
    },
    bookingDetails: {
      ticketType: String,
      pricePerTicket: Number,
      subtotal: Number,
      taxes: {
        type: Number,
        default: 0,
      },
      fees: {
        type: Number,
        default: 0,
      },
      discount: {
        type: Number,
        default: 0,
      },
      discountCode: String,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded', 'partial-refunded'],
      default: 'pending',
    },
    bookingStatus: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled', 'completed'],
      default: 'pending',
    },
    paymentMethod: {
      type: String,
      enum: ['credit_card', 'debit_card', 'upi', 'paypal', 'stripe', 'wallet'],
    },
    transactionId: String,
    requestId: String,
    paymentGateway: String,
    confirmationEmail: {
      type: Boolean,
      default: false,
    },
    specialRequests: String,
    cancellationReason: String,
    refundedAmount: {
      type: Number,
      default: 0,
    },
    refundedAt: Date,
    externalBookingId: String,
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Indexing
bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ event: 1 });
bookingSchema.index({ bookingStatus: 1 });
bookingSchema.index({ paymentStatus: 1 });

// Virtual for booking reference
bookingSchema.virtual('bookingReference').get(function () {
  return `BK-${this._id.toString().slice(-8).toUpperCase()}-${this.createdAt.getTime().toString().slice(-4)}`;
});

module.exports = mongoose.model('Booking', bookingSchema);
