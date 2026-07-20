'use strict';

const { mongoose } = require('../config/mongo');

/**
 * Artist profile document (MongoDB).
 * `userId` references the MySQL users.id for the artist account.
 */
const artistProfileSchema = new mongoose.Schema(
  {
    userId: { type: Number, required: true, unique: true, index: true },
    name: { type: String, required: true },
    category: { type: String, required: true, index: true },
    bio: { type: String, default: '' },
    hourlyRate: { type: Number, default: 0 },
    location: { type: String, default: '' },
    tags: { type: [String], default: [] },
  },
  { timestamps: true, collection: 'artist_profiles' }
);

module.exports =
  mongoose.models.ArtistProfile ||
  mongoose.model('ArtistProfile', artistProfileSchema);
