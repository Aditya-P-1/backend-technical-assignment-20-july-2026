// Mirrors the backend state machine so the UI only offers valid actions.

export const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  in_progress: 'In Progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

export const STATUS_STYLES = {
  pending: 'bg-amber-100 text-amber-800',
  confirmed: 'bg-blue-100 text-blue-800',
  in_progress: 'bg-indigo-100 text-indigo-800',
  completed: 'bg-emerald-100 text-emerald-800',
  cancelled: 'bg-slate-200 text-slate-600',
};

const TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['in_progress', 'cancelled'],
  in_progress: ['completed'],
  completed: [],
  cancelled: [],
};

/**
 * Returns the list of status actions available to `role` given the
 * current status, matching the backend rules:
 *  - artists: any valid transition on their bookings
 *  - clients: cancel only (from pending or confirmed)
 */
export function availableActions(currentStatus, role) {
  const allowed = TRANSITIONS[currentStatus] || [];
  if (role === 'client') {
    return allowed.filter((s) => s === 'cancelled');
  }
  return allowed;
}
