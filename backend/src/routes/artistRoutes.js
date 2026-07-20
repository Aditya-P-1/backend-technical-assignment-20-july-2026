'use strict';

const express = require('express');
const artistController = require('../controllers/artistController');
const authenticate = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const {
  idParamSchema,
  reviewsQuerySchema,
  artistsQuerySchema,
} = require('../validators/schemas');

const router = express.Router();

router.use(authenticate);

// GET /artists - listing for the frontend (supports ?category=)
router.get('/', validate(artistsQuerySchema, 'query'), artistController.list);

// GET /artists/:id/reviews - reviews from completed bookings + summary
router.get(
  '/:id/reviews',
  validate(idParamSchema, 'params'),
  validate(reviewsQuerySchema, 'query'),
  artistController.reviews
);

module.exports = router;
