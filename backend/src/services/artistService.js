'use strict';

const artistRepository = require('../repositories/artistRepository');

const artistService = {
  /**
   * List artist profiles (optionally filtered by category) for the
   * frontend artists listing page.
   */
  async listArtists({ category } = {}) {
    const profiles = await artistRepository.list({ category });
    return profiles.map((p) => ({
      id: p.userId,
      name: p.name,
      category: p.category,
      bio: p.bio,
      hourlyRate: p.hourlyRate,
      location: p.location,
      tags: p.tags,
    }));
  },
};

module.exports = artistService;
