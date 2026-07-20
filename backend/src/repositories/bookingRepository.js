'use strict';

const { query } = require('../config/mysql');

/**
 * Data access for the MySQL `bookings` table.
 */
const bookingRepository = {
  async findById(id) {
    const rows = await query(
      `SELECT id, artist_id, client_id, status, amount, notes, event_start, event_end, created_at
         FROM bookings
        WHERE id = ?
        LIMIT 1`,
      [id]
    );
    return rows[0] || null;
  },

  /**
   * Confirmed bookings for an artist that overlap the given window.
   * Overlap rule: existing.start < new.end AND existing.end > new.start.
   */
  async findOverlappingConfirmed(artistId, eventStart, eventEnd) {
    const rows = await query(
      `SELECT id, artist_id, client_id, status, event_start, event_end
         FROM bookings
        WHERE artist_id = ?
          AND status = 'confirmed'
          AND event_start < ?
          AND event_end > ?`,
      [artistId, eventEnd, eventStart]
    );
    return rows;
  },

  async create({ artistId, clientId, eventStart, eventEnd, notes, amount = 0 }) {
    const result = await query(
      `INSERT INTO bookings (artist_id, client_id, status, amount, notes, event_start, event_end)
       VALUES (?, ?, 'pending', ?, ?, ?, ?)`,
      [artistId, clientId, amount, notes ?? null, eventStart, eventEnd]
    );
    return this.findById(result.insertId);
  },

  async updateStatus(id, status) {
    await query('UPDATE bookings SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  },

  /**
   * List bookings visible to a given user (as artist or client).
   */
  async findForUser(userId, role) {
    const column = role === 'artist' ? 'artist_id' : 'client_id';
    const rows = await query(
      `SELECT id, artist_id, client_id, status, amount, notes, event_start, event_end, created_at
         FROM bookings
        WHERE ${column} = ?
        ORDER BY created_at DESC`,
      [userId]
    );
    return rows;
  },

  /**
   * Return booking ids that are completed for a given artist.
   * Used to filter which reviews are eligible to display.
   */
  async findCompletedBookingIdsForArtist(artistId) {
    const rows = await query(
      `SELECT id FROM bookings WHERE artist_id = ? AND status = 'completed'`,
      [artistId]
    );
    return rows.map((r) => r.id);
  },
};

module.exports = bookingRepository;
