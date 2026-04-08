const User = require('../models/User');
const SOSAlert = require('../models/SOSAlert');
const Event = require('../models/Event');
const catchAsync = require('../utils/catchAsync');
const AppError = require('../utils/AppError');

exports.triggerSOS = catchAsync(async (req, res) => {
  const { eventId, description, severity, latitude, longitude } = req.body;

  if (!eventId) {
    throw new AppError('Event ID is required', 400);
  }

  if (!severity || !['low', 'medium', 'high', 'critical'].includes(severity)) {
    throw new AppError('Valid severity level is required', 400);
  }

  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  const sosAlert = await SOSAlert.create({
    user: req.userId,
    event: eventId,
    description,
    severity,
    location: latitude && longitude ? {
      type: 'Point',
      coordinates: [longitude, latitude],
    } : undefined,
    status: 'active',
  });

  // Populate details
  await sosAlert.populate([
    { path: 'user', select: 'name email phone' },
    { path: 'event', select: 'title venue location' },
  ]);

  res.status(201).json({
    success: true,
    message: 'SOS alert created successfully',
    data: sosAlert,
  });
});

exports.getCrowdDensity = catchAsync(async (req, res) => {
  const { eventId } = req.params;

  const event = await Event.findById(eventId);
  if (!event) {
    throw new AppError('Event not found', 404);
  }

  const density = {
    eventId: event._id,
    eventTitle: event.title,
    totalCapacity: event.maxAttendees || event.totalTickets,
    currentAttendance: event.attendeeCount,
    occupancyPercentage: event.occupancyPercentage,
    estimatedCrowdLevel: getCrowdLevel(event.occupancyPercentage),
  };

  res.json({
    success: true,
    data: density,
  });
});

exports.remarkEvent = catchAsync(async (req, res) => {
  const { eventId } = req.params;

  const user = await User.findById(req.userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!user.favoriteEvents) {
    user.favoriteEvents = [];
  }

  const isFavorited = user.favoriteEvents.includes(eventId);

  if (isFavorited) {
    user.favoriteEvents = user.favoriteEvents.filter((id) => id.toString() !== eventId);
  } else {
    user.favoriteEvents.push(eventId);
  }

  await user.save();

  res.json({
    success: true,
    message: isFavorited ? 'Event removed from favorites' : 'Event added to favorites',
    data: {
      eventId,
      isFavorited: !isFavorited,
    },
  });
});

exports.getFavoriteEvents = catchAsync(async (req, res) => {
  const user = await User.findById(req.userId).populate('favoriteEvents');

  res.json({
    success: true,
    data: user.favoriteEvents || [],
  });
});

// Helper function to determine crowd level
function getCrowdLevel(occupancyPercentage) {
  if (occupancyPercentage < 25) return 'LOW';
  if (occupancyPercentage < 50) return 'MODERATE';
  if (occupancyPercentage < 75) return 'HIGH';
  if (occupancyPercentage < 90) return 'VERY_HIGH';
  return 'CRITICAL';
}
