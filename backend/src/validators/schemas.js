'use strict';

const { z } = require('zod');
const { ALL_STATUSES } = require('../utils/bookingStateMachine');

const loginSchema = z.object({
  email: z.string().email('A valid email is required'),
  password: z.string().min(1, 'Password is required'),
});

const createBookingSchema = z.object({
  artist_id: z.coerce.number().int().positive('artist_id is required'),
  event_start: z.string().min(1, 'event_start is required'),
  event_end: z.string().min(1, 'event_end is required'),
  notes: z
    .string({ required_error: 'notes is required' })
    .trim()
    .min(1, 'notes is required')
    .max(2000, 'notes must be 2000 characters or fewer'),
});

const updateStatusSchema = z.object({
  status: z.enum(ALL_STATUSES, {
    errorMap: () => ({ message: `status must be one of: ${ALL_STATUSES.join(', ')}` }),
  }),
});

const idParamSchema = z.object({
  id: z.coerce.number().int().positive('id must be a positive integer'),
});

const reviewsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

const artistsQuerySchema = z.object({
  category: z.string().min(1).optional(),
});

module.exports = {
  loginSchema,
  createBookingSchema,
  updateStatusSchema,
  idParamSchema,
  reviewsQuerySchema,
  artistsQuerySchema,
};
