'use strict';

const AppError = require('./AppError');

/**
 * Booking status state machine.
 *
 * pending      --> confirmed     (artist approves the request)
 * confirmed    --> in_progress   (event has started)
 * in_progress  --> completed     (event is done)
 * pending      --> cancelled     (either party, before confirmation)
 * confirmed    --> cancelled     (either party, after confirmation)
 *
 * Any other transition is invalid and must return HTTP 422.
 */

const STATUSES = Object.freeze({
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
});

const ALL_STATUSES = Object.freeze(Object.values(STATUSES));

// Allowed target statuses keyed by current status.
const TRANSITIONS = Object.freeze({
  [STATUSES.PENDING]: [STATUSES.CONFIRMED, STATUSES.CANCELLED],
  [STATUSES.CONFIRMED]: [STATUSES.IN_PROGRESS, STATUSES.CANCELLED],
  [STATUSES.IN_PROGRESS]: [STATUSES.COMPLETED],
  [STATUSES.COMPLETED]: [],
  [STATUSES.CANCELLED]: [],
});

function isValidStatus(status) {
  return ALL_STATUSES.includes(status);
}

/**
 * Returns true when moving `from` -> `to` is permitted by the state machine.
 */
function canTransition(from, to) {
  const allowed = TRANSITIONS[from];
  if (!allowed) return false;
  return allowed.includes(to);
}

/**
 * Asserts a transition is valid, throwing a 422 AppError otherwise.
 */
function assertTransition(from, to) {
  if (!isValidStatus(to)) {
    throw AppError.unprocessable(
      `Invalid target status "${to}". Valid statuses: ${ALL_STATUSES.join(', ')}.`
    );
  }
  if (from === to) {
    throw AppError.unprocessable(`Booking is already in status "${to}".`);
  }
  if (!canTransition(from, to)) {
    throw AppError.unprocessable(
      `Invalid status transition: "${from}" -> "${to}".`
    );
  }
}

module.exports = {
  STATUSES,
  ALL_STATUSES,
  TRANSITIONS,
  isValidStatus,
  canTransition,
  assertTransition,
};
