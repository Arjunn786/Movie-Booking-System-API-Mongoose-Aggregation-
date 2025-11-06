const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  _id: String, // e.g., "U1"
  name: String,
  email: String,
  joinedAt: Date,
});

module.exports = mongoose.model('User', userSchema);