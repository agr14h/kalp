# SpotOn API Guide

Complete API documentation with examples and use cases.

## Base URL
```
Development: http://localhost:5000
Production: https://api.spoton.com (replace with your domain)
```

## Authentication

All protected endpoints require a JWT token in the `Authorization` header:

```
Authorization: Bearer <your_jwt_token>
```

---

## 🔐 Authentication Endpoints

### 1. Signup

**Endpoint:** `POST /api/auth/signup`

**Public** - No auth required

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@email.com",
  "password": "SecurePass123!",
  "role": "attendee",
  "interests": ["music", "tech", "food"]
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@email.com",
      "role": "attendee",
      "interests": ["music", "tech", "food"]
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 2. Login

**Endpoint:** `POST /api/auth/login`

**Public** - No auth required

**Request Body:**
```json
{
  "email": "john@email.com",
  "password": "SecurePass123!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@email.com",
      "role": "attendee"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

### 3. Get Current User

**Endpoint:** `GET /api/auth/me`

**Protected** - Requires JWT token

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@email.com",
    "role": "attendee",
    "avatar": "https://cloudinary.com/avatar.jpg",
    "interests": ["music", "tech"],
    "bookedEvents": ["507f1f77bcf86cd799439012"],
    "favoriteEvents": ["507f1f77bcf86cd799439013"]
  }
}
```

### 4. Update Profile

**Endpoint:** `PUT /api/auth/profile`

**Protected** - Requires JWT token

**Request Body:**
```json
{
  "name": "John Updated",
  "bio": "Music lover",
  "phone": "+919876543210",
  "interests": ["music", "tech", "sports"],
  "avatar": "https://cloudinary.com/new-avatar.jpg",
  "location": {
    "coordinates": [77.2273, 28.6139],
    "address": "123 Main St",
    "city": "Delhi",
    "country": "India"
  }
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": { /* updated user object */ }
}
```

### 5. Change Password

**Endpoint:** `POST /api/auth/change-password`

**Protected** - Requires JWT token

**Request Body:**
```json
{
  "currentPassword": "OldPass123!",
  "newPassword": "NewPass456!",
  "confirmPassword": "NewPass456!"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Password changed successfully"
}
```

---

## 🎪 Event Endpoints

### 1. Create Event

**Endpoint:** `POST /api/events`

**Protected** - Requires JWT token with `organizer` role

**Request Body:**
```json
{
  "title": "Tech Conference 2024",
  "description": "Annual tech conference with keynotes...",
  "category": "tech",
  "venue": "Convention Center",
  "dateTime": "2024-12-15T18:00:00Z",
  "endDateTime": "2024-12-15T22:00:00Z",
  "location": {
    "coordinates": [77.2090, 28.6139],
    "address": "123 Tech Park",
    "city": "Delhi",
    "state": "Delhi",
    "country": "India",
    "zipCode": "110001"
  },
  "pricingTiers": {
    "earlyBird": {
      "price": 1500,
      "quantity": 100,
      "endDate": "2024-11-01T23:59:59Z"
    },
    "regular": {
      "price": 2500,
      "quantity": 200
    },
    "lastMinute": {
      "price": 3500,
      "quantity": 50,
      "startDate": "2024-12-13T00:00:00Z"
    }
  },
  "totalTickets": 350,
  "tags": ["technology", "networking"],
  "isAccessible": true,
  "isEco": false
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "title": "Tech Conference 2024",
    "category": "tech",
    "ticketsSold": 0,
    "organizer": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Jane Organizer"
    }
  }
}
```

### 2. List Events

**Endpoint:** `GET /api/events`

**Public** - No auth required

**Query Parameters:**
```
?search=conference
&category=tech
&startDate=2024-12-01
&endDate=2024-12-31
&minPrice=1000
&maxPrice=5000
&page=1
&limit=20
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "events": [
      {
        "_id": "507f1f77bcf86cd799439014",
        "title": "Tech Conference 2024",
        "description": "Annual tech conference...",
        "category": "tech",
        "venue": "Convention Center",
        "location": {
          "type": "Point",
          "coordinates": [77.2090, 28.6139]
        },
        "dateTime": "2024-12-15T18:00:00Z",
        "organizer": {
          "_id": "507f1f77bcf86cd799439011",
          "name": "Jane Organizer"
        },
        "pricingTiers": {
          "earlyBird": { "price": 1500, "quantity": 100 },
          "regular": { "price": 2500, "quantity": 200 },
          "lastMinute": { "price": 3500, "quantity": 50 }
        },
        "ticketsSold": 45,
        "totalTickets": 350,
        "occupancyPercentage": "12.86"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 150,
      "pages": 8
    }
  }
}
```

### 3. Get Single Event

**Endpoint:** `GET /api/events/:id`

**Public** - No auth required

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "_id": "507f1f77bcf86cd799439014",
    "title": "Tech Conference 2024",
    "description": "Full description...",
    "views": 234,
    "ratings": 4.5,
    "reviewCount": 12,
    /* ... complete event details ... */
  }
}
```

### 4. Get Nearby Events

**Endpoint:** `GET /api/events/nearby`

**Public** - No auth required

**Query Parameters:**
```
?latitude=28.6139
&longitude=77.2090
&radius=50
&category=tech
&page=1
&limit=20
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "events": [
      /* events sorted by proximity */
    ],
    "pagination": { /* ... */ }
  }
}
```

### 5. Get Trending Events

**Endpoint:** `GET /api/events/trending`

**Public** - No auth required

**Query Parameters:**
```
?limit=10
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    /* trending events sorted by popularity */
  ]
}
```

### 6. Update Event

**Endpoint:** `PUT /api/events/:id`

**Protected** - Requires JWT token with `organizer` role and event ownership

**Request Body:**
```json
{
  "title": "Updated Event Name",
  "description": "Updated description",
  /* ... other fields to update ... */
}
```

### 7. Delete Event

**Endpoint:** `DELETE /api/events/:id`

**Protected** - Requires JWT token with `organizer` role and event ownership

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Event deleted successfully"
}
```

### 8. Get Organizer Events

**Endpoint:** `GET /api/organizer/events`

**Protected** - Requires JWT token with `organizer` role

**Query Parameters:**
```
?status=upcoming
&page=1
&limit=20
```

### 9. Get Event Stats

**Endpoint:** `GET /api/events/:id/stats`

**Protected** - Requires JWT token with `organizer` role and event ownership

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalTickets": 350,
    "ticketsSold": 120,
    "availableTickets": 230,
    "revenue": 300000,
    "views": 5600,
    "ratings": 4.7,
    "reviewCount": 45,
    "occupancyPercentage": "34.29"
  }
}
```

---

## 🎫 Booking Endpoints

### 1. Create Booking

**Endpoint:** `POST /api/bookings`

**Protected** - Requires JWT token with `attendee` role

**Request Body:**
```json
{
  "eventId": "507f1f77bcf86cd799439014",
  "numberOfTickets": 3,
  "ticketType": "earlyBird",
  "specialRequests": "Need wheelchair accessible seats"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439020",
    "user": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "John Doe",
      "email": "john@email.com"
    },
    "event": {
      "_id": "507f1f77bcf86cd799439014",
      "title": "Tech Conference 2024"
    },
    "numberOfTickets": 3,
    "bookingDetails": {
      "ticketType": "earlyBird",
      "pricePerTicket": 1500,
      "subtotal": 4500,
      "taxes": 360,
      "fees": 135,
      "discount": 0
    },
    "totalAmount": 4995,
    "paymentStatus": "pending",
    "bookingStatus": "pending",
    "bookingReference": "BK-86cd7999-4568",
    "tickets": [
      {
        "_id": "507f1f77bcf86cd799439021",
        "qrCode": "{...}",
        "status": "booked"
      },
      /* more tickets */
    ]
  }
}
```

### 2. Get User Bookings

**Endpoint:** `GET /api/bookings`

**Protected** - Requires JWT token

**Query Parameters:**
```
?status=confirmed
&page=1
&limit=10
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "bookings": [
      /* booking objects */
    ],
    "pagination": { /* ... */ }
  }
}
```

### 3. Get Single Booking

**Endpoint:** `GET /api/bookings/:id`

**Protected** - Requires JWT token

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    /* complete booking object */
  }
}
```

### 4. Confirm Payment

**Endpoint:** `POST /api/bookings/:id/confirm-payment`

**Protected** - Requires JWT token

**Request Body:**
```json
{
  "transactionId": "stripe_${TRANSACTION_ID}",
  "paymentMethod": "stripe"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Payment confirmed successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439020",
    "paymentStatus": "completed",
    "bookingStatus": "confirmed",
    /* ... */
  }
}
```

### 5. Cancel Booking

**Endpoint:** `POST /api/bookings/:id/cancel`

**Protected** - Requires JWT token

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439020",
    "bookingStatus": "cancelled",
    "paymentStatus": "refunded",
    "refundedAmount": 4995
  }
}
```

---

## 🎟️ Ticket Endpoints

### 1. Get User Tickets

**Endpoint:** `GET /api/tickets`

**Protected** - Requires JWT token

**Query Parameters:**
```
?status=booked
&eventId=507f1f77bcf86cd799439014
&page=1
&limit=20
```

### 2. Validate Ticket (QR Scan)

**Endpoint:** `POST /api/tickets/validate`

**Protected** - Requires JWT token

**Request Body:**
```json
{
  "qrCode": "{\"ticketId\":\"...\",\"eventId\":\"...\"}"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "valid": true,
    "ticket": {
      "id": "507f1f77bcf86cd799439021",
      "user": {
        "name": "John Doe",
        "email": "john@email.com"
      },
      "event": {
        "title": "Tech Conference 2024",
        "venue": "Convention Center",
        "dateTime": "2024-12-15T18:00:00Z"
      },
      "status": "booked"
    }
  }
}
```

### 3. Check-In Ticket

**Endpoint:** `POST /api/tickets/:id/check-in`

**Protected** - Requires JWT token

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Ticket checked in successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439021",
    "status": "checked-in",
    "checkedInAt": "2024-12-15T18:15:30Z"
  }
}
```

### 4. Transfer Ticket

**Endpoint:** `POST /api/tickets/:id/transfer`

**Protected** - Requires JWT token and ticket ownership

**Request Body:**
```json
{
  "transferToEmail": "newuser@email.com"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Ticket transferred successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439021",
    "user": "507f1f77bcf86cd799439025",
    "transferredAt": "2024-12-10T10:30:00Z",
    "isTransferable": false
  }
}
```

---

## 🤖 Recommendation Endpoints

### 1. Get Personalized Recommendations

**Endpoint:** `GET /api/recommendations/personalized`

**Protected** - Requires JWT token

**Query Parameters:**
```
?limit=10
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439014",
      "title": "Music Festival",
      "recommendationScore": 85,
      /* ... event details ... */
    }
  ]
}
```

### 2. Get Trending Events

**Endpoint:** `GET /api/recommendations/trending`

**Protected** - Requires JWT token

**Query Parameters:**
```
?limit=10
&timeframe=24
```

### 3. Get Similar Events

**Endpoint:** `GET /api/recommendations/similar/:eventId`

**Protected** - Requires JWT token

### 4. Get Friends' Recommendations

**Endpoint:** `GET /api/recommendations/friends`

**Protected** - Requires JWT token

---

## 🛡️ Safety Endpoints

### 1. Trigger SOS Alert

**Endpoint:** `POST /api/safety/sos`

**Protected** - Requires JWT token

**Request Body:**
```json
{
  "eventId": "507f1f77bcf86cd799439014",
  "description": "Feeling unsafe, need assistance",
  "severity": "high",
  "latitude": 28.6139,
  "longitude": 77.2090
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "SOS alert created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439030",
    "user": { "_id": "...", "name": "...", "phone": "..." },
    "event": { "_id": "...", "title": "..." },
    "severity": "high",
    "status": "active"
  }
}
```

### 2. Get Crowd Density

**Endpoint:** `GET /api/safety/crowd-density/:eventId`

**Protected** - Requires JWT token

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "eventId": "507f1f77bcf86cd799439014",
    "eventTitle": "Tech Conference 2024",
    "totalCapacity": 350,
    "currentAttendance": 120,
    "occupancyPercentage": "34.29",
    "estimatedCrowdLevel": "MODERATE"
  }
}
```

### 3. Add/Remove Favorite

**Endpoint:** `POST /api/safety/favorites/:eventId`

**Protected** - Requires JWT token

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Event added to favorites",
  "data": {
    "eventId": "507f1f77bcf86cd799439014",
    "isFavorited": true
  }
}
```

### 4. Get Favorite Events

**Endpoint:** `GET /api/safety/favorites`

**Protected** - Requires JWT token

---

## 📊 Analytics Endpoints

### 1. Get Organizer Dashboard

**Endpoint:** `GET /api/analytics/organizer/dashboard`

**Protected** - Requires JWT token with `organizer` role

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "totalEvents": 15,
    "eventsByStatus": {
      "upcoming": 5,
      "ongoing": 1,
      "completed": 9
    },
    "totalRevenue": 500000,
    "totalBookings": 250,
    "averageRevenuePerEvent": 33333.33,
    "latestBookings": [ /* ... */ ]
  }
}
```

### 2. Get Event Metrics

**Endpoint:** `GET /api/analytics/events/:eventId/metrics`

**Protected** - Requires JWT token

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "eventId": "507f1f77bcf86cd799439014",
    "title": "Tech Conference 2024",
    "totalTickets": 350,
    "ticketsSold": 120,
    "availableTickets": 230,
    "occupancyPercentage": "34.29",
    "totalRevenue": 300000,
    "totalBookings": 120,
    "completedBookings": 115,
    "cancelledBookings": 5,
    "averageTicketsPerBooking": "1.00",
    "bookingsTrend": [
      { "_id": "2024-12-01", "count": 10, "revenue": 25000 },
      /* ... */
    ]
  }
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Field error 1", "Field error 2"]
}
```

### Common Error Codes

- **400**: Bad Request - Validation failed
- **401**: Unauthorized - Invalid or missing token
- **403**: Forbidden - Insufficient permissions
- **404**: Not Found - Resource doesn't exist
- **409**: Conflict - Duplicate entry
- **429**: Too Many Requests - Rate limit exceeded
- **500**: Internal Server Error

---

## Rate Limiting

- **Standard**: 100 requests per 15 minutes
- **Auth Endpoints**: 5 requests per 15 minutes

---

## Example Workflow

### Complete Booking Flow

1. **Signup** (if new user)
   ```bash
   POST /api/auth/signup
   ```

2. **Login** or Get Token
   ```bash
   POST /api/auth/login
   ```

3. **Search Events**
   ```bash
   GET /api/events?search=conference
   GET /api/events/nearby?latitude=28.6139&longitude=77.2090
   ```

4. **Get Event Details**
   ```bash
   GET /api/events/:id
   ```

5. **Create Booking**
   ```bash
   POST /api/bookings
   ```

6. **Process Payment**
   ```bash
   POST /api/bookings/:id/confirm-payment
   ```

7. **Receive Tickets with QR Codes**
   ```bash
   GET /api/tickets/:id
   ```

8. **Validate/Check-In at Event**
   ```bash
   POST /api/tickets/validate
   POST /api/tickets/:id/check-in
   ```

---

**Last Updated**: December 2024
**API Version**: 1.0.0
