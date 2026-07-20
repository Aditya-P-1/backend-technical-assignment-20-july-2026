'use strict';

const reviewRepository = require('../repositories/reviewRepository');
const bookingRepository = require('../repositories/bookingRepository');

const reviewService = {
  /**
   * Reviews for an artist, restricted to reviews from completed bookings,
   * with a summary (average, total, score distribution) and pagination.
   */
  async getArtistReviews({ artistId, page, limit }) {
    const completedBookingIds =
      await bookingRepository.findCompletedBookingIdsForArtist(artistId);

    // No completed bookings -> no eligible reviews.
    if (completedBookingIds.length === 0) {
      return {
        reviews: [],
        summary: { average: 0, total: 0, distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 } },
        pagination: { page, limit, total: 0, totalPages: 0 },
      };
    }

    const [reviews, total, summary] = await Promise.all([
      reviewRepository.findByArtistPaged({
        artistId,
        bookingIds: completedBookingIds,
        page,
        limit,
      }),
      reviewRepository.countByArtist({ artistId, bookingIds: completedBookingIds }),
      reviewRepository.summaryByArtist({ artistId, bookingIds: completedBookingIds }),
    ]);

    return {
      reviews: reviews.map((r) => ({
        id: String(r._id),
        bookingId: r.bookingId,
        artistId: r.artistId,
        clientId: r.clientId,
        score: r.score,
        comment: r.comment,
        createdAt: r.createdAt,
      })),
      summary,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },
};

module.exports = reviewService;
