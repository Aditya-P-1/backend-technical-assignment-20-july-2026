'use strict';

const bookingService = require('../services/bookingService');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');

const bookingController = {
  create: asyncHandler(async (req, res) => {
    const booking = await bookingService.createBooking({
      client: req.user,
      artistId: req.body.artist_id,
      eventStart: req.body.event_start,
      eventEnd: req.body.event_end,
      notes: req.body.notes,
    });
    return success(res, { booking }, 201);
  }),

  updateStatus: asyncHandler(async (req, res) => {
    const booking = await bookingService.updateStatus({
      actor: req.user,
      bookingId: req.params.id,
      targetStatus: req.body.status,
    });
    return success(res, { booking }, 200);
  }),

  list: asyncHandler(async (req, res) => {
    const bookings = await bookingService.listForUser(req.user);
    return success(res, { bookings }, 200);
  }),
};

module.exports = bookingController;
