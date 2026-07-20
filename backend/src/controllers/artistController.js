'use strict';

const artistService = require('../services/artistService');
const reviewService = require('../services/reviewService');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');

const artistController = {
  list: asyncHandler(async (req, res) => {
    const artists = await artistService.listArtists({ category: req.query.category });
    return success(res, { artists }, 200);
  }),

  reviews: asyncHandler(async (req, res) => {
    const { page, limit } = req.query;
    const result = await reviewService.getArtistReviews({
      artistId: req.params.id,
      page,
      limit,
    });
    return success(res, result, 200);
  }),
};

module.exports = artistController;
