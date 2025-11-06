const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(cors());

// MongoDB connection
mongoose.connect('mongodb://localhost:27017/moviebooking', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
  console.log('Connected to MongoDB');
});

// Import models
const Movie = require('./models/Movie');
const User = require('./models/User');
const Booking = require('./models/Booking');

// Create Routes
app.post('/movies', async (req, res) => {
  try {
    const movie = new Movie(req.body);
    await movie.save();
    res.status(200).json({ message: 'Movie created successfully', movie });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/users', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();
    res.status(200).json({ message: 'User registered successfully', user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/bookings', async (req, res) => {
  try {
    // Check if user and movie exist
    const user = await User.findById(req.body.userId);
    const movie = await Movie.findById(req.body.movieId);
    
    if (!user) {
      return res.status(400).json({ error: 'User not found' });
    }
    if (!movie) {
      return res.status(400).json({ error: 'Movie not found' });
    }

    const booking = new Booking(req.body);
    await booking.save();
    res.status(200).json({ message: 'Booking created successfully', booking });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Aggregation Routes

// Route 1: Get total bookings and total seats booked per movie
app.get('/analytics/movie-bookings', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      {
        $group: {
          _id: '$movieId',
          totalBookings: { $sum: 1 },
          totalSeats: { $sum: '$seats' }
        }
      },
      {
        $lookup: {
          from: 'movies',
          localField: '_id',
          foreignField: '_id',
          as: 'movie'
        }
      },
      { $unwind: '$movie' },
      {
        $project: {
          _id: 0,
          movieId: '$_id',
          movieTitle: '$movie.title',
          totalBookings: 1,
          totalSeats: 1
        }
      },
      { $sort: { totalSeats: -1 } }
    ]);
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route 2: Get booking history for each user with movie titles
app.get('/analytics/user-bookings', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: '_id',
          as: 'movie'
        }
      },
      { $unwind: '$movie' },
      {
        $group: {
          _id: '$userId',
          userName: { $first: '$user.name' },
          userEmail: { $first: '$user.email' },
          bookings: {
            $push: {
              bookingId: '$_id',
              movieTitle: '$movie.title',
              seats: '$seats',
              bookingDate: '$bookingDate',
              status: '$status'
            }
          },
          totalBookings: { $sum: 1 }
        }
      },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          userName: 1,
          userEmail: 1,
          totalBookings: 1,
          bookings: 1
        }
      },
      { $sort: { totalBookings: -1 } }
    ]);
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route 3: Find users who booked more than 2 times
app.get('/analytics/top-users', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      {
        $group: {
          _id: '$userId',
          bookingCount: { $sum: 1 },
          totalSeats: { $sum: '$seats' }
        }
      },
      { $match: { bookingCount: { $gt: 2 } } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          _id: 0,
          userId: '$_id',
          userName: '$user.name',
          userEmail: '$user.email',
          bookingCount: 1,
          totalSeats: 1
        }
      },
      { $sort: { bookingCount: -1 } }
    ]);
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route 4: Total seats booked per genre
app.get('/analytics/genre-wise-bookings', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: '_id',
          as: 'movie'
        }
      },
      { $unwind: '$movie' },
      {
        $group: {
          _id: '$movie.genre',
          totalBookings: { $sum: 1 },
          totalSeats: { $sum: '$seats' },
          movies: { $addToSet: '$movie.title' }
        }
      },
      {
        $project: {
          _id: 0,
          genre: '$_id',
          totalBookings: 1,
          totalSeats: 1,
          uniqueMovies: { $size: '$movies' }
        }
      },
      { $sort: { totalSeats: -1 } }
    ]);
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Route 5: Get all current active bookings with movie and user details
app.get('/analytics/active-bookings', async (req, res) => {
  try {
    const result = await Booking.aggregate([
      { $match: { status: 'Booked' } },
      {
        $lookup: {
          from: 'users',
          localField: 'userId',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $lookup: {
          from: 'movies',
          localField: 'movieId',
          foreignField: '_id',
          as: 'movie'
        }
      },
      { $unwind: '$movie' },
      {
        $project: {
          _id: 0,
          bookingId: '$_id',
          userName: '$user.name',
          userEmail: '$user.email',
          movieTitle: '$movie.title',
          movieGenre: '$movie.genre',
          seats: 1,
          bookingDate: 1,
          status: 1
        }
      },
      { $sort: { bookingDate: -1 } }
    ]);
    
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

module.exports = app;