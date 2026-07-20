'use strict';

const express = require('express');
const bookingController = require('../controllers/bookingController');
const authenticate = require('../middleware/authenticate');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validate');
const {
  createBookingSchema,
  updateStatusSchema,
  idParamSchema,
} = require('../validators/schemas');

const router = express.Router();

router.use(authenticate);

// GET /bookings - list bookings for the authenticated user
router.get('/', bookingController.list);

// POST /bookings - only clients can create bookings
router.post(
  '/',
  authorize('client'),
  validate(createBookingSchema, 'body'),
  bookingController.create
);

// PATCH /bookings/:id/status - artists and clients (with rules in the service)
router.patch(
  '/:id/status',
  authorize('artist', 'client'),
  validate(idParamSchema, 'params'),
  validate(updateStatusSchema, 'body'),
  bookingController.updateStatus
);

module.exports = router;
