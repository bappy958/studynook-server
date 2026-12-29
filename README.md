# StudyNook Backend

A library study room booking web app built with Node.js, Express, MongoDB (Mongoose), JWT, cookie-parser, bcryptjs, cors, and dotenv.

## Project Overview

StudyNook allows users to browse available study rooms, make bookings, and manage their reservations. The backend provides authentication, CRUD operations for rooms, and a booking system with conflict detection.

## Required .ENV Variables

Create a `.env` file in the project root with the following variables. **Important:** Do not add a trailing "/" to `CLIENT_URL` as this may break CORS configuration on Render/Vercel deployments.

| Variable | Description |
|---|---|
| `PORT` | Server port (default: 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWT tokens |
| `CLIENT_URL` | Frontend application URL (e.g., `http://localhost:3000`) |
| `NODE_ENV` | Environment: `development` or `production` |

## Local Run Instructions

1. Install dependencies: `npm install`
2. Set up your `.env` file with the required variables listed above.
3. Start the server: `node server.js`
4. The server will run on the port specified in `.env` (default: 5000).
5. Health check: `GET http://localhost:<PORT>/api/health`

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user (password min 6 chars, 1 uppercase, 1 lowercase)
- `POST /api/auth/login` - Login and set HTTP-only JWT cookie
- `POST /api/auth/google` - Google OAuth upsert and set JWT cookie
- `GET /api/auth/me` - Get current user (protected)
- `POST /api/auth/logout` - Clear JWT cookie

### Rooms

- `GET /api/rooms` - List rooms with optional filters (latest, search, amenities, rate range)
- `GET /api/rooms/:id` - Get room by ID (populates owner)
- `POST /api/rooms` - Create a new room (protected, owner = req.user.id)
- `GET /api/my-listings` - Get user's rooms (protected)
- `PUT /api/rooms/:id` - Update room (protected, owner verification required)
- `DELETE /api/rooms/:id` - Delete room (protected, owner verification required)

### Bookings

- `POST /api/bookings` - Create a new booking (protected, conflict detection)
- `GET /api/bookings/my-bookings` - Get user's bookings (protected, populated with room info)
- `PATCH /api/bookings/:id/cancel` - Cancel a booking (protected)

## Technology Stack

- Node.js & Express
- MongoDB with Mongoose ODM
- JWT for authentication (http-only cookies)
- bcryptjs for password hashing
- cors for cross-origin requests
- dotenv for environment configuration
