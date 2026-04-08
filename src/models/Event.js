const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: 200,
    },
    description: {
      type: String,
      required: [true, 'Event description is required'],
      maxlength: 2000,
    },
    category: {
      type: String,
      enum: ['music', 'sports', 'tech', 'arts', 'food', 'fitness', 'education', 'networking', 'eco', 'other'],
      required: true,
    },
    posterURL: {
      type: String,
      default: null,
    },
    posterPublicId: String,
    venue: {
      type: String,
      required: [true, 'Venue name is required'],
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: [true, 'Coordinates are required'],
      },
      address: String,
      city: String,
      state: String,
      country: String,
      zipCode: String,
    },
    dateTime: {
      type: Date,
      required: [true, 'Event date and time is required'],
    },
    endDateTime: {
      type: Date,
      required: [true, 'Event end time is required'],
    },
    organizer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tags: [String],
    isAccessible: {
      type: Boolean,
      default: false,
    },
    isEco: {
      type: Boolean,
      default: false,
    },
    pricingTiers: {
      earlyBird: {
        price: {
          type: Number,
          default: 0,
        },
        quantity: {
          type: Number,
          default: 0,
        },
        sold: {
          type: Number,
          default: 0,
        },
        endDate: Date,
      },
      regular: {
        price: {
          type: Number,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
        sold: {
          type: Number,
          default: 0,
        },
      },
      lastMinute: {
        price: {
          type: Number,
          default: null,
        },
        quantity: {
          type: Number,
          default: 0,
        },
        sold: {
          type: Number,
          default: 0,
        },
        startDate: Date,
      },
    },
    totalTickets: Number,
    ticketsSold: {
      type: Number,
      default: 0,
    },
    attendeeCount: {
      type: Number,
      default: 0,
    },
    maxAttendees: {
      type: Number,
      default: null,
    },
    status: {
      type: String,
      enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
      default: 'upcoming',
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
    ratings: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    cancellationPolicy: String,
    termsAndConditions: String,
    socialLinks: {
      facebook: String,
      instagram: String,
      twitter: String,
      website: String,
    },
    views: {
      type: Number,
      default: 0,
    },
    popularity: {
      type: Number,
      default: 0,
    },
    sosEnabled: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Geospatial index
eventSchema.index({ 'location.coordinates': '2dsphere' });
eventSchema.index({ dateTime: 1 });
eventSchema.index({ organizer: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ isPublished: 1 });

// Virtual for available tickets
eventSchema.virtual('availableTickets').get(function () {
  return this.totalTickets - this.ticketsSold;
});

// Virtual for occupancy percentage
eventSchema.virtual('occupancyPercentage').get(function () {
  if (this.maxAttendees === null) return 0;
  return ((this.attendeeCount / this.maxAttendees) * 100).toFixed(2);
});

// Determine current pricing tier
eventSchema.methods.getCurrentPricingTier = function () {
  const now = new Date();
  
  // Check if early bird is available
  if (this.pricingTiers.earlyBird.endDate && now < this.pricingTiers.earlyBird.endDate) {
    if (this.pricingTiers.earlyBird.sold < this.pricingTiers.earlyBird.quantity) {
      return { type: 'earlyBird', ...this.pricingTiers.earlyBird };
    }
  }
  
  // Check if last minute has started
  if (this.pricingTiers.lastMinute.startDate && now >= this.pricingTiers.lastMinute.startDate) {
    if (this.pricingTiers.lastMinute.sold < this.pricingTiers.lastMinute.quantity) {
      return { type: 'lastMinute', ...this.pricingTiers.lastMinute };
    }
  }
  
  // Regular pricing
  if (this.pricingTiers.regular.sold < this.pricingTiers.regular.quantity) {
    return { type: 'regular', ...this.pricingTiers.regular };
  }
  
  return null; // Sold out
};

// Auto-update status based on dates
eventSchema.pre('save', function (next) {
  const now = new Date();
  const eventDate = new Date(this.dateTime);
  const endDate = new Date(this.endDateTime);
  
  if (this.status !== 'cancelled') {
    if (now > endDate) {
      this.status = 'completed';
    } else if (now >= eventDate && now <= endDate) {
      this.status = 'ongoing';
    }
  }
  
  next();
});

module.exports = mongoose.model('Event', eventSchema);
