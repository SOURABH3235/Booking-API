# Appointment Booking API


## Features

- User registration and login with bcrypt password hashing.
- JWT authentication and `user` / `provider` role authorization.
- Providers can create and view their time slots.
- Users can view future available slots, book a slot, view their bookings and cancel a booking.
- Booking conflict protection using an atomic slot update, a unique booking index and a MongoDB transaction.
- Joi request validation, centralized error handling, Helmet, CORS and rate limiting.
- Jest + Supertest integration tests using an in-memory MongoDB replica set.

## Requirements

- Node.js 18 or later
- MongoDB running locally, or a MongoDB Atlas connection string
- npm

## Setup

```bash
npm install
```

Copy `.env.example` to `.env` and set your values:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/appointment_booking
JWT_SECRET=use_a_long_random_secret_here
JWT_EXPIRES_IN=1d
NODE_ENV=development
```

Start the API:

```bash
npm run dev
```

Health check: `GET http://localhost:5000/api/health`

## API endpoints

All protected requests use this header:

`Authorization: Bearer YOUR_JWT_TOKEN`

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register user or provider |
| POST | `/api/auth/login` | Public | Login |
| GET | `/api/slots/available` | Public | List future available slots; optional `?provider=USER_ID` |
| POST | `/api/slots` | Provider | Create a slot |
| GET | `/api/slots/mine` | Provider | List provider's slots |
| POST | `/api/bookings/:slotId` | User | Book a slot |
| GET | `/api/bookings/mine/list` | User | List own bookings |
| PATCH | `/api/bookings/:bookingId/cancel` | User | Cancel own active booking |

### Example request bodies

Register:

```json
{
  "name": "Aarav",
  "email": "aarav@example.com",
  "password": "password123",
  "role": "provider"
}
```

Login:

```json
{
  "email": "aarav@example.com",
  "password": "password123"
}
```

Create a slot (provider token):

```json
{
  "startTime": "2030-06-10T10:00:00.000Z",
  "endTime": "2030-06-10T10:30:00.000Z"
}
```

## Testing

```bash
npm test
```

The test suite uses `mongodb-memory-server`; its first run may download a MongoDB binary. The transaction-based booking flow requires a MongoDB replica set. MongoDB Atlas supports transactions, and the test setup starts an in-memory replica set.

## Suggested Postman workflow

1. Register a provider and copy the token.
2. Use the provider token to create a future slot.
3. Register a normal user and copy that token.
4. List available slots and book one using its ID.
5. Try booking the same slot with another user; the API should return `409 Conflict`.
6. Cancel the original booking and check available slots again.

## Project structure

```text
appointment-booking-api/
├── src/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   └── server.js
├── tests/api.test.js
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Important notes

- Never commit `.env` or real secrets to GitHub.
- The registration endpoint intentionally allows choosing `user` or `provider` for this student project. For a public production service, provider accounts should be approved by an administrator rather than self-selected.
- Booking uses MongoDB transactions, so use a replica-set deployment (such as Atlas) rather than a standalone MongoDB server.
