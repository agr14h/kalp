# Quick Start Guide - SpotOn Backend

Get the SpotOn backend running in 5 minutes!

## ⚡ Quick Start (Windows)

### 1. Run Setup Script
```bash
setup.bat
```

### 2. Configure Environment
Edit `.env` with your settings:
```env
MONGODB_URI=mongodb://localhost:27017/spoton
JWT_SECRET=your_secure_secret_key_here
PORT=5000
```

### 3. Start Server
```bash
npm run dev
```

### 4. Access API
- **Health Check**: http://localhost:5000/health
- **API Docs**: http://localhost:5000/api/docs

---

## ⚡ Quick Start (Mac/Linux)

### 1. Run Setup Script
```bash
chmod +x setup.sh
./setup.sh
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your values
```

### 3. Start Server
```bash
npm run dev
```

---

## 📋 First Steps

### 1. Create User Account

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "SecurePass123!",
    "role": "attendee",
    "interests": ["music", "tech"]
  }'
```

**Save the token from response**

### 2. Login

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123!"
  }'
```

### 3. View Your Profile

```bash
curl -X GET http://localhost:5000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### 4. Create Event (as Organizer)

**First, create organizer account:**
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Organizer",
    "email": "organizer@example.com",
    "password": "SecurePass123!",
    "role": "organizer"
  }'
```

**Then create event:**
```bash
curl -X POST http://localhost:5000/api/events \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ORGANIZER_TOKEN" \
  -d '{
    "title": "Tech Summit 2024",
    "description": "Annual tech conference",
    "category": "tech",
    "venue": "Convention Center",
    "dateTime": "2024-12-20T10:00:00Z",
    "endDateTime": "2024-12-20T18:00:00Z",
    "location": {
      "coordinates": [77.2090, 28.6139],
      "address": "123 Tech Park",
      "city": "Delhi",
      "country": "India"
    },
    "pricingTiers": {
      "earlyBird": {
        "price": 1500,
        "quantity": 100,
        "endDate": "2024-11-20T23:59:59Z"
      },
      "regular": {
        "price": 2500,
        "quantity": 200
      },
      "lastMinute": {
        "price": 3500,
        "quantity": 50,
        "startDate": "2024-12-18T00:00:00Z"
      }
    },
    "totalTickets": 350
  }'
```

### 5. List Events

```bash
curl -X GET http://localhost:5000/api/events
```

### 6. Find Nearby Events

```bash
curl -X GET "http://localhost:5000/api/events/nearby?latitude=28.6139&longitude=77.2090&radius=50"
```

### 7. Book Event (as Attendee)

```bash
curl -X POST http://localhost:5000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ATTENDEE_TOKEN" \
  -d '{
    "eventId": "EVENT_ID_FROM_PREVIOUS_RESPONSE",
    "numberOfTickets": 2,
    "ticketType": "earlyBird"
  }'
```

### 8. Get Booking Details

```bash
curl -X GET http://localhost:5000/api/bookings \
  -H "Authorization: Bearer ATTENDEE_TOKEN"
```

### 9. Validate Ticket (QR Scan Simulation)

```bash
# Get ticket QR code from booking response first
curl -X POST http://localhost:5000/api/tickets/validate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{
    "qrCode": "TICKET_QR_CODE"
  }'
```

### 10. Get Recommendations

```bash
curl -X GET http://localhost:5000/api/recommendations/personalized?limit=10 \
  -H "Authorization: Bearer ATTENDEE_TOKEN"
```

---

## 🛠 Development Commands

```bash
# Start dev server (with auto-reload)
npm run dev

# Start production server
npm start

# Run linter
npm run lint

# Fix linting issues
npm run lint:fix

# Run tests
npm test

# Watch mode tests
npm run test:watch
```

---

## 📊 Project Structure

```
SpotOn-Backend/
├── src/
│   ├── config/          # Configuration
│   ├── controllers/      # HTTP handlers
│   ├── models/          # Database schemas
│   ├── routes/          # API routes
│   ├── services/        # Business logic
│   ├── middlewares/     # Custom middleware
│   ├── utils/           # Helpers
│   └── server.js        # Main entry
├── tests/               # Test files
├── package.json         # Dependencies
├── .env.example         # Environment template
├── README.md            # Full documentation
└── DEPLOYMENT_GUIDE.md  # Deployment instructions
```

---

## 🔑 Key Features

### ✅ Authentication
- JWT tokens
- Role-based access control
- Password hashing

### ✅ Events
- Create and manage events
- Geolocation-based search
- Dynamic pricing

### ✅ Bookings
- Ticket booking system
- QR code generation
- Payment tracking

### ✅ Recommendations
- Smart recommendations
- Trending events
- Similar events

### ✅ Safety
- SOS alerts
- Crowd density tracking
- Favorite events

---

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### MongoDB Connection Error
1. Check MongoDB is running
2. Verify connection string in .env
3. Check firewall settings

### JWT Token Errors
1. Ensure token is in Authorization header
2. Check token hasn't expired
3. Verify JWT_SECRET matches

### Build Errors
```bash
# Clear node_modules
rm -rf node_modules
npm install

# Clear package lock
rm package-lock.json
npm install
```

---

## 📚 API Documentation

Full API documentation available at:
- **Local**: http://localhost:5000/api/docs
- **File**: See `API_GUIDE.md`

---

## 🚀 Next Steps

1. ✅ Configure MongoDB
2. ✅ Set up Cloudinary for uploads
3. ✅ Configure Stripe for payments
4. ✅ Add email notifications
5. ✅ Deploy to production

---

## ❓ FAQ

**Q: Can I use MongoDB Atlas instead of local MongoDB?**
A: Yes! Set `MONGODB_URI` in .env to your Atlas connection string.

**Q: How do I add file uploads?**
A: Configure Cloudinary credentials in .env, files will be uploaded automatically.

**Q: Can I modify the pricing tiers?**
A: Yes, each event can have custom pricing during creation.

**Q: How are recommendations calculated?**
A: Based on interests, location, bookings, and event popularity.

---

**Happy Building! 🎉**

Need help? Check README.md or DEPLOYMENT_GUIDE.md
