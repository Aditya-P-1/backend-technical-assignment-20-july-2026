'use strict';

const { mongoose } = require('../config/mongo');

/**
 * Review document (MongoDB).
 * `bookingId` references the MySQL bookings.id the review belongs to.
 * `artistId` / `clientId` reference MySQL users.id values.
 */
const reviewSchema = new mongoose.Schema(
  {
    bookingId: { type: Number, required: true, index: true },
    artistId: { type: Number, required: true, index: true },
    clientId: { type: Number, required: true },
    score: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, default: '' },
  },
  { timestamps: true, collection: 'reviews' }
);

reviewSchema.index({ artistId: 1, createdAt: -1 });

module.exports =
  mongoose.models.Review || mongoose.model('Review', reviewSchema);
