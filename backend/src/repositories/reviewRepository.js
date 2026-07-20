'use strict';

const Review = require('../models/Review');

/**
 * Data access for reviews (MongoDB).
 */
const reviewRepository = {
  /**
   * Paginated reviews for an artist, restricted to an allow-list of booking ids
   * (i.e. reviews tied to completed bookings), most recent first.
   */
  async findByArtistPaged({ artistId, bookingIds, page, limit }) {
    const filter = {
      artistId: Number(artistId),
      bookingId: { $in: bookingIds },
    };
    const skip = (page - 1) * limit;
    return Review.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();
  },

  async countByArtist({ artistId, bookingIds }) {
    return Review.countDocuments({
      artistId: Number(artistId),
      bookingId: { $in: bookingIds },
    });
  },

  /**
   * Aggregate summary (average, total, score distribution) across the
   * eligible reviews only.
   */
  async summaryByArtist({ artistId, bookingIds }) {
    const rows = await Review.aggregate([
      { $match: { artistId: Number(artistId), bookingId: { $in: bookingIds } } },
      {
        $group: {
          _id: '$score',
          count: { $sum: 1 },
        },
      },
    ]);

    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let total = 0;
    let scoreSum = 0;
    for (const row of rows) {
      const score = row._id;
      if (distribution[score] !== undefined) {
        distribution[score] = row.count;
      }
      total += row.count;
      scoreSum += score * row.count;
    }

    const average = total === 0 ? 0 : Number((scoreSum / total).toFixed(2));
    return { average, total, distribution };
  },

  async create(review) {
    return Review.create(review);
  },
};

module.exports = reviewRepository;
