'use strict';

const ArtistProfile = require('../models/ArtistProfile');

/**
 * Data access for artist profiles (MongoDB).
 */
const artistRepository = {
  async list({ category } = {}) {
    const filter = {};
    if (category) filter.category = category;
    return ArtistProfile.find(filter).sort({ name: 1 }).lean();
  },

  async findByUserId(userId) {
    return ArtistProfile.findOne({ userId: Number(userId) }).lean();
  },

  async upsert(profile) {
    return ArtistProfile.findOneAndUpdate(
      { userId: profile.userId },
      { $set: profile },
      { upsert: true, new: true }
    ).lean();
  },
};

module.exports = artistRepository;
