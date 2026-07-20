'use strict';

const AppError = require('../utils/AppError');
const bookingRepository = require('../repositories/bookingRepository');
const userRepository = require('../repositories/userRepository');
const { STATUSES, assertTransition } = require('../utils/bookingStateMachine');

const bookingService = {
  /**
   * Create a pending booking. Only clients may call this (enforced in route).
   */
  async createBooking({ client, artistId, eventStart, eventEnd, notes }) {
    const start = new Date(eventStart);
    const end = new Date(eventEnd);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      throw AppError.badRequest('event_start and event_end must be valid dates');
    }
    if (end <= start) {
      throw AppError.badRequest('event_end must be after event_start');
    }
    if (start.getTime() < Date.now()) {
      throw AppError.badRequest('event_start cannot be in the past');
    }

    const artist = await userRepository.findById(artistId);
    if (!artist || artist.role !== 'artist') {
      throw AppError.notFound('Artist not found');
    }

    const overlapping = await bookingRepository.findOverlappingConfirmed(
      artistId,
      toSql(start),
      toSql(end)
    );
    if (overlapping.length > 0) {
      throw AppError.conflict(
        'Artist already has a confirmed booking overlapping this time window'
      );
    }

    return bookingRepository.create({
      artistId,
      clientId: client.id,
      eventStart: toSql(start),
      eventEnd: toSql(end),
      notes,
    });
  },

  /**
   * Update a booking status, enforcing ownership rules and the state machine.
   */
  async updateStatus({ actor, bookingId, targetStatus }) {
    const booking = await bookingRepository.findById(bookingId);
    if (!booking) {
      throw AppError.notFound('Booking not found');
    }

    // Ownership rules.
    if (actor.role === 'artist') {
      if (booking.artist_id !== actor.id) {
        throw AppError.forbidden('You can only update bookings assigned to you');
      }
    } else if (actor.role === 'client') {
      if (booking.client_id !== actor.id) {
        throw AppError.forbidden('You can only update your own bookings');
      }
      // A client can only cancel.
      if (targetStatus !== STATUSES.CANCELLED) {
        throw AppError.forbidden('Clients can only cancel bookings');
      }
    } else {
      throw AppError.forbidden('Unknown role');
    }

    // State machine enforcement -> throws 422 on invalid transition.
    assertTransition(booking.status, targetStatus);

    return bookingRepository.updateStatus(bookingId, targetStatus);
  },

  async listForUser(user) {
    return bookingRepository.findForUser(user.id, user.role);
  },
};

function toSql(date) {
  // MySQL DATETIME format: 'YYYY-MM-DD HH:MM:SS'
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

module.exports = bookingService;
