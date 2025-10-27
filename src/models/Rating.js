const mongoose = require('mongoose');

const ratingSchema = new mongoose.Schema({
  titleId: { type: String, required: true, unique: true },
  averageRating: { type: Number, required: true },
  count: { type: Number, required: true },
  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Rating', ratingSchema);
