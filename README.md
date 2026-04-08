# SpotOn - Hyper-Local Event Ticketing Platform Backend

## 🎯 Overview

SpotOn is a production-ready, scalable backend for a hyper-local event ticketing platform. It provides comprehensive features for event discovery, ticket booking, organizer tools, smart recommendations, and community safety.

## ✨ Key Features

### Core Services
- 🔐 **JWT-based Authentication** with role-based access control (RBAC)
- 🎪 **Event Management** with dynamic pricing tiers (Early Bird, Regular, Last Minute)
- 🎫 **Ticket Booking & Management** with QR code generation
- 📍 **Geolocation Features** for nearby event discovery
- 🤖 **Smart Recommendations** based on interests, location, and history
- 🔒 **Security Features** including SOS alerts and crowd density monitoring
- ❤️ **Favorites System** for bookmarking events

### Advanced Features
- Real-time crowd density tracking
- QR-based ticket validation
- Ticket transfer system
- Event popularity scoring
- Payment status tracking
- Comprehensive booking management

### Security
- Helmet.js for security headers
- Rate limiting
- MongoDB sanitization
- Password hashing with bcryptjs
- JWT token expiration
- CORS configuration

## 🛠 Tech Stack

- **Runtime**: Node.js (18+)
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT
- **Password Hashing**: bcryptjs
- **Validation**: Joi
- **QR Codes**: qrcode library
- **Security**: Helmet, CORS, Rate Limiting

## 📦 Installation

### Prerequisites
- Node.js 18+ and npm
- MongoDB (local or Atlas)

### Setup

```bash
# 1. Clone/Navigate to project
cd SpotOn-Backend

# 2. Install dependencies
npm install

# 3. Create .env file from example
cp .env.example .env

# 4. Configure environment variables
# Edit .env with your settings:
# - MONGODB_URI
# - JWT_SECRET
# - PORT
# - Other optional services (Cloudinary, Stripe, etc.)

# 5. Start development server
npm run dev

# Production
npm start
```

## 🗂 Project Structure

```
src/
├── config/              # Configuration files
├── models/              # Mongoose schemas
├── controllers/         # HTTP request handlers
├── services/            # Business logic
├── routes/              # API routes
├── middlewares/         # Custom middleware
├── utils/               # Helper functions
│   ├── AppError.js
│   ├── catchAsync.js
│   ├── tokenUtils.js
│   ├── qrCodeUtils.js
│   ├── geoUtils.js
│   ├── emailUtils.js
│   └── validation.js
└── server.js            # Main entry point

tests/                  # Test files
```

## 📚 API Endpoints

### Authentication
```
POST   /api/auth/signup              - Register user
POST   /api/auth/login               - Login user
GET    /api/auth/me                  - Get profile
PUT    /api/auth/profile             - Update profile
POST   /api/auth/change-password     - Change password
```

### Events
```
POST   /api/events                   - Create event (Organizer)
GET    /api/events                   - List events
GET    /api/events/:id               - Get event details
PUT    /api/events/:id               - Update event
DELETE /api/events/:id               - Delete event
GET    /api/events/nearby            - Find nearby events
GET    /api/events/trending          - Trending events
GET    /api/organizer/events         - Organizer's events
GET    /api/events/:id/stats         - Event statistics
```

### Bookings
```
POST   /api/bookings                 - Create booking
GET    /api/bookings                 - List user bookings
GET    /api/bookings/:id             - Get booking details
POST   /api/bookings/:id/confirm-payment - Confirm payment
POST   /api/bookings/:id/cancel      - Cancel booking
```

### Tickets
```
GET    /api/tickets                  - List tickets
GET    /api/tickets/:id              - Get ticket
POST   /api/tickets/validate         - Validate QR code
POST   /api/tickets/:id/check-in     - Check-in ticket
POST   /api/tickets/:id/transfer     - Transfer ticket
```

### Recommendations
```
GET    /api/recommendations/personalized - Personalized events
GET    /api/recommendations/trending     - Trending events
GET    /api/recommendations/similar/:id  - Similar events
GET    /api/recommendations/friends      - Friends' events
```

### Safety Features
```
POST   /api/safety/sos               - Trigger SOS alert
GET    /api/safety/crowd-density/:id - Get crowd density
POST   /api/safety/favorites/:id     - Add/remove favorite
GET    /api/safety/favorites         - Get favorites
```

## 🔑 Key Business Logic

### Dynamic Pricing
Events support three pricing tiers with automatic switching:
- **Early Bird**: Limited quantity, lower price, time-based
- **Regular**: Standard pricing
- **Last Minute**: Price increase when close to event

### Recommendation Algorithm
Scoring system considers:
- User interests match (+50 points)
- Location proximity (up to +30 points)
- Event popularity and ratings
- Past booking history
- Recently added events (+20 points)

### Crowd Density Levels
- **LOW**: < 25% capacity
- **MODERATE**: 25-50%
- **HIGH**: 50-75%
- **VERY_HIGH**: 75-90%
- **CRITICAL**: > 90%

## 📝 Data Models

### User
- name, email, password
- role (attendee, organizer, admin)
- interests, phone, bio
- location (geospatial)
- bookedEvents, favoriteEvents
- Authentication tracking fields

### Event
- title, description, category
- venue location (geospatial coordinates)
- organizer reference
- dateTime, endDateTime
- pricing tiers with stock tracking
- ticket sales and attendance
- tags, ratings, popularity

### Booking
- user, event references
- numberOfTickets, totalAmount
- payment and booking status
- ticket references
- transaction tracking
- refund information

### Ticket
- user, event, booking references
- QR code (unique)
- status (booked, checked-in, used, cancelled)
- check-in metadata
- transfer tracking

## 🔒 Security Features

### Authentication & Authorization
- JWT tokens with configurable expiration
- Role-based access control
- Password hashing with bcryptjs
- Login attempt tracking and account locking

### Request Security
- Helmet.js security headers
- CORS configuration
- Rate limiting (100 requests per 15 minutes)
- MongoDB sanitization against injection

### Data Validation
- Joi schema validation
- Input sanitization
- Error handling middleware
- Meaningful error messages

## 🚀 Deployment Ready

### Environment Considerations
- Configurable via .env file
- MongoDB Atlas support
- Cloudinary/AWS S3 integration ready
- Stripe payment simulation
- Email notifications ready

### Scaling Features
- Database indexing on frequently queried fields
- Pagination on list endpoints
- Geospatial queries for location-based features
- Support for Redis caching
- Request logging for monitoring

## 🧪 Testing

```bash
# Run tests
npm test

# Run with coverage
npm test -- --coverage

# Watch mode
npm run test:watch
```

## 📋 Environment Variables

See `.env.example` for all available configuration options. Key variables:

```
MONGODB_URI              # MongoDB connection string
JWT_SECRET              # JWT signing secret
PORT                    # Server port (default: 5000)
NODE_ENV                # Environment (development/production)
CLOUDINARY_*            # File upload service
STRIPE_*                # Payment processing
EMAIL_*                 # Email notifications
REDIS_*                 # Caching (optional)
```

## 🤝 Contributing

1. Follow the established folder structure
2. Use service layer for business logic
3. Add error handling with AppError
4. Use catchAsync for async handlers
5. Validate inputs with Joi schemas
6. Document complex functions

## 📄 License

MIT

## 🎯 Next Steps

1. ✅ Set up MongoDB connection
2. ✅ Configure JWT secret
3. ✅ Implement file upload service (Cloudinary/S3)
4. ✅ Add payment gateway integration (Stripe)
5. ✅ Set up email service (Nodemailer)
6. ✅ Deploy to production (Heroku, AWS, Azure)
7. ✅ Set up monitoring and logging
8. ✅ Implement WebSocket for real-time features

## 📞 API Documentation

Visit `http://localhost:5000/api/docs` for interactive API documentation after starting the server.

---

**Built for hackathons and production deployments** 🚀
