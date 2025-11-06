# Movie Booking System API (Mongoose Aggregation)

A RESTful API for managing movies, users, and bookings with advanced MongoDB aggregation pipelines.

## Features

- Create and manage movies, users, and bookings
- Advanced analytics using Mongoose aggregation pipelines
- Comprehensive booking analytics and reporting

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start MongoDB server locally

3. Run the application:
```bash
npm start
# or for development
npm run dev
```

## API Endpoints

### Create Routes
- `POST /movies` - Create a movie
- `POST /users` - Register a user  
- `POST /bookings` - Create a booking

### Analytics Routes (Using Aggregation)
- `GET /analytics/movie-bookings` - Total bookings and seats per movie
- `GET /analytics/user-bookings` - Booking history for each user
- `GET /analytics/top-users` - Users with more than 2 bookings
- `GET /analytics/genre-wise-bookings` - Total seats booked per genre
- `GET /analytics/active-bookings` - All active bookings with details

## Sample Data

### Create a Movie
```json
POST /movies
{
  "_id": "M1",
  "title": "Avengers: Endgame",
  "genre": "Action",
  "releaseYear": 2019,
  "durationMins": 181
}
```

### Register a User
```json
POST /users
{
  "_id": "U1",
  "name": "John Doe",
  "email": "john@example.com",
  "joinedAt": "2024-01-15T10:00:00Z"
}
```

### Create a Booking
```json
POST /bookings
{
  "_id": "B1",
  "userId": "U1",
  "movieId": "M1",
  "bookingDate": "2024-01-20T18:00:00Z",
  "seats": 2,
  "status": "Booked"
}
```

## Database Schema

- **movies**: _id, title, genre, releaseYear, durationMins
- **users**: _id, name, email, joinedAt
- **bookings**: _id, userId, movieId, bookingDate, seats, status

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose (with Aggregation Pipelines)