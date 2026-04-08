const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema(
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
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    ticketType: {
      type: String,
      enum: ['earlyBird', 'regular', 'lastMinute'],
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    price: {
      type: Number,
      required: true,
    },
    qrCode: {
      type: String,
      unique: true,
      required: true,
    },
    qrCodeImage: String,
    status: {
      type: String,
      enum: ['booked', 'checked-in', 'cancelled', 'used'],
      default: 'booked',
    },
    checkedInAt: Date,
    checkedInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    transferredTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    transferredAt: Date,
    isTransferable: {
      type: Boolean,
      default: true,
    },
    notes: String,
    validationMetadata: {
      deviceId: String,
      validatedAt: Date,
      validatedBy: String,
    },
  },
  {
    timestamps: true,
  }
);

// Ensure unique QR codes per event
ticketSchema.index({ qrCode: 1, event: 1 }, { unique: true });
ticketSchema.index({ user: 1, event: 1 });
ticketSchema.index({ status: 1 });

module.exports = mongoose.model('Ticket', ticketSchema);
