# Event Booking & Ticketing API

A production-ready REST API for managing events and ticket bookings with role-based access control.

## 🚀 Features

- **User Authentication**: JWT-based secure authentication
- **Role-Based Access**: Organizer and Attendee roles with specific permissions
- **Event Management**: CRUD operations for events (Organizer only)
- **Atomic Booking**: Thread-safe ticket booking with no overbooking
- **Booking Management**: Create and cancel bookings with automatic ticket restoration
- **Validation**: Comprehensive request validation using Joi
- **Security**: Rate limiting, helmet, CORS, password hashing
- **Pagination**: Efficient data retrieval with pagination support

## 📋 Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: MongoDB
- **ODM**: Mongoose
- **Authentication**: JWT (jsonwebtoken)
- **Validation**: Joi
- **Security**: bcrypt, helmet, express-rate-limit

## 🛠️ Installation

### Prerequisites
- Node.js 18 or higher
- MongoDB instance (local or cloud)

### Setup

1. Clone the repository
```bash
git clone <repository-url>
cd backend
```

2. Install dependencies
```bash
npm install
```

3. Configure environment variables
```bash
cp .env.example .env
```

Edit `.env` and set your values:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/event-booking-db
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
```

4. Start the server
```bash
# Development
npm run dev

# Production
npm start
```

## 📚 API Documentation

Base URL: `http://localhost:5000/api`

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "attendee"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

---

### Event Endpoints

#### Get All Events (Public)
```http
GET /events?page=1&limit=10&status=published&category=conference&search=tech
```

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `status` (optional): Filter by status (draft, published, cancelled, completed)
- `category` (optional): Filter by category
- `search` (optional): Search in title, description, location

#### Get Single Event
```http
GET /events/:id
```

#### Create Event (Organizer only)
```http
POST /events
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Tech Conference 2024",
  "description": "Annual technology conference",
  "date": "2024-12-15T09:00:00Z",
  "location": "San Francisco, CA",
  "capacity": 500,
  "ticketPrice": 99.99,
  "category": "conference"
}
```

#### Update Event (Organizer only - own events)
```http
PUT /events/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Updated Title",
  "status": "published"
}
```

#### Delete Event (Organizer only - own events)
```http
DELETE /events/:id
Authorization: Bearer <token>
```

#### Get My Events (Organizer only)
```http
GET /events/my/events?page=1&limit=10
Authorization: Bearer <token>
```

---

### Booking Endpoints

#### Create Booking (Attendee only)
```http
POST /bookings
Authorization: Bearer <token>
Content-Type: application/json

{
  "eventId": "event_id_here",
  "numberOfTickets": 2
}
```

**Response:**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "_id": "...",
    "event": {...},
    "attendee": {...},
    "numberOfTickets": 2,
    "totalAmount": 199.98,
    "status": "confirmed",
    "bookingReference": "BK-xyz123-ABC45"
  }
}
```

#### Get My Bookings (Attendee only)
```http
GET /bookings/my/bookings?page=1&limit=10&status=confirmed
Authorization: Bearer <token>
```

#### Get Single Booking
```http
GET /bookings/:id
Authorization: Bearer <token>
```

#### Cancel Booking (Attendee only - own bookings)
```http
PATCH /bookings/:id/cancel
Authorization: Bearer <token>
```

#### Get Event Bookings (Organizer only)
```http
GET /bookings/organizer/bookings?page=1&limit=10
Authorization: Bearer <token>
```

---

## 🔒 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: 
  - API: 100 requests per 15 minutes
  - Auth: 5 requests per 15 minutes
- **Input Validation**: Joi schemas on all routes
- **Security Headers**: Helmet.js
- **CORS**: Configurable cross-origin resource sharing

## 🧪 Testing

```bash
npm test
```

## 🐳 Docker Deployment

```bash
# Build image
docker build -t event-booking-api .

# Run container
docker run -p 5000:5000 --env-file .env event-booking-api
```

## 📊 Database Schema

### User
- name, email, password (hashed), role (attendee/organizer), isActive

### Event
- title, description, organizer (ref: User), date, location, capacity, availableTickets, ticketPrice, status, category

### Booking
- event (ref: Event), attendee (ref: User), numberOfTickets, totalAmount, status, bookingReference

## 🚦 Status Codes

- `200 OK`: Success
- `201 Created`: Resource created
- `400 Bad Request`: Validation error
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Duplicate resource
- `500 Internal Server Error`: Server error

## 📝 License

MIT

## 👤 Author

ECX Capstone Project
