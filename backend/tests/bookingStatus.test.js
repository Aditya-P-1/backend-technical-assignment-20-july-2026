'use strict';

/**
 * Integration test for PATCH /bookings/:id/status.
 *
 * Required by the assignment: verify that an INVALID status transition
 * returns HTTP 422 with an error message. Also covers a couple of valid
 * cases and ownership rules for confidence.
 *
 * The MySQL repository is mocked so the test runs without a live database,
 * while still exercising the full HTTP stack: routing -> auth middleware ->
 * validation -> controller -> service -> state machine.
 */

const jwt = require('jsonwebtoken');
const request = require('supertest');

// Mock the booking repository (data layer) before requiring the app.
jest.mock('../src/repositories/bookingRepository', () => ({
  findById: jest.fn(),
  updateStatus: jest.fn(),
  findOverlappingConfirmed: jest.fn(),
  create: jest.fn(),
  findForUser: jest.fn(),
  findCompletedBookingIdsForArtist: jest.fn(),
}));

const bookingRepository = require('../src/repositories/bookingRepository');
const createApp = require('../src/app');
const env = require('../src/config/env');

const app = createApp();

function tokenFor({ id, role }) {
  return jwt.sign(
    { sub: id, role, iat: Math.floor(Date.now() / 1000) },
    env.jwt.secret,
    { expiresIn: '1h' }
  );
}

const ARTIST = { id: 10, role: 'artist' };
const CLIENT = { id: 20, role: 'client' };

beforeEach(() => {
  jest.clearAllMocks();
});

describe('PATCH /bookings/:id/status', () => {
  test('returns 422 with an error message for an invalid transition (pending -> completed)', async () => {
    bookingRepository.findById.mockResolvedValue({
      id: 1,
      artist_id: ARTIST.id,
      client_id: CLIENT.id,
      status: 'pending',
    });

    const res = await request(app)
      .patch('/bookings/1/status')
      .set('Authorization', `Bearer ${tokenFor(ARTIST)}`)
      .send({ status: 'completed' });

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(typeof res.body.error).toBe('string');
    expect(res.body.error.length).toBeGreaterThan(0);
    expect(res.body.error).toMatch(/transition/i);
    // Invalid transition must not persist any change.
    expect(bookingRepository.updateStatus).not.toHaveBeenCalled();
  });

  test('allows a valid transition (pending -> confirmed) by the assigned artist', async () => {
    bookingRepository.findById.mockResolvedValue({
      id: 2,
      artist_id: ARTIST.id,
      client_id: CLIENT.id,
      status: 'pending',
    });
    bookingRepository.updateStatus.mockResolvedValue({
      id: 2,
      artist_id: ARTIST.id,
      client_id: CLIENT.id,
      status: 'confirmed',
    });

    const res = await request(app)
      .patch('/bookings/2/status')
      .set('Authorization', `Bearer ${tokenFor(ARTIST)}`)
      .send({ status: 'confirmed' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.booking.status).toBe('confirmed');
    expect(bookingRepository.updateStatus).toHaveBeenCalledWith(2, 'confirmed');
  });

  test('forbids a client from confirming a booking (client can only cancel) -> 403', async () => {
    bookingRepository.findById.mockResolvedValue({
      id: 3,
      artist_id: ARTIST.id,
      client_id: CLIENT.id,
      status: 'pending',
    });

    const res = await request(app)
      .patch('/bookings/3/status')
      .set('Authorization', `Bearer ${tokenFor(CLIENT)}`)
      .send({ status: 'confirmed' });

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  test('rejects requests without a token -> 401', async () => {
    const res = await request(app)
      .patch('/bookings/1/status')
      .send({ status: 'confirmed' });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('rejects an unknown status value via validation -> 400', async () => {
    const res = await request(app)
      .patch('/bookings/1/status')
      .set('Authorization', `Bearer ${tokenFor(ARTIST)}`)
      .send({ status: 'not_a_real_status' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});
