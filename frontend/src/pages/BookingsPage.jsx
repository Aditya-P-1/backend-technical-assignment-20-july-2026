import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api';
import ErrorState from '../components/ErrorState';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';
import StatusUpdate from '../components/StatusUpdate';
import { useAuth } from '../context/AuthContext';

const STATUS_ORDER = [
  'all',
  'pending',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
];

const STATUS_LABELS = {
  all: 'All',
  pending: 'Pending',
  confirmed: 'Confirmed',
  in_progress: 'In progress',
  completed: 'Completed',
  cancelled: 'Cancelled',
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const cardVariants = {
  hidden: {
    opacity: 0,
    y: 24,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.48,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: 12,
    scale: 0.97,
    transition: {
      duration: 0.2,
    },
  },
};

function formatDate(value) {
  if (!value) return 'Date unavailable';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable';
  }

  return date.toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function getBookingDate(booking) {
  return (
    booking.eventDate ||
    booking.event_start ||
    booking.eventStart ||
    null
  );
}

function getDuration(booking) {
  if (booking.durationHours !== undefined) {
    return booking.durationHours;
  }

  const startValue =
    booking.event_start ||
    booking.eventStart ||
    booking.eventDate;

  const endValue =
    booking.event_end ||
    booking.eventEnd;

  if (!startValue || !endValue) {
    return null;
  }

  const start = new Date(startValue);
  const end = new Date(endValue);

  if (
    Number.isNaN(start.getTime()) ||
    Number.isNaN(end.getTime())
  ) {
    return null;
  }

  return Math.max(
    0,
    (end.getTime() - start.getTime()) / (60 * 60 * 1000),
  );
}

export default function BookingsPage() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [activeStatus, setActiveStatus] = useState('all');

  async function loadBookings() {
    setLoading(true);
    setError('');

    try {
      const data = await bookingsApi.list();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'Unable to load bookings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError('');

      try {
        const data = await bookingsApi.list();

        if (active) {
          setBookings(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setError(err?.message || 'Unable to load bookings.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  async function handleUpdate(id, status) {
    setActionError('');

    try {
      const updated = await bookingsApi.updateStatus(id, status);

      setBookings((current) =>
        current.map((booking) =>
          booking.id === id
            ? {
                ...booking,
                ...updated,
                status: updated?.status || status,
              }
            : booking,
        ),
      );
    } catch (err) {
      setActionError(
        err?.message || 'Unable to update booking status.',
      );

      throw err;
    }
  }

  const statusCounts = useMemo(() => {
    return STATUS_ORDER.reduce((counts, status) => {
      counts[status] =
        status === 'all'
          ? bookings.length
          : bookings.filter(
              (booking) => booking.status === status,
            ).length;

      return counts;
    }, {});
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    const filtered =
      activeStatus === 'all'
        ? bookings
        : bookings.filter(
            (booking) => booking.status === activeStatus,
          );

    return [...filtered].sort((first, second) => {
      const firstDate = new Date(
        getBookingDate(first) || 0,
      ).getTime();

      const secondDate = new Date(
        getBookingDate(second) || 0,
      ).getTime();

      return secondDate - firstDate;
    });
  }, [activeStatus, bookings]);

  const activeBookings = useMemo(() => {
    return bookings.filter((booking) =>
      ['pending', 'confirmed', 'in_progress'].includes(
        booking.status,
      ),
    ).length;
  }, [bookings]);

  if (loading) {
    return <Spinner label="Loading bookings..." />;
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={loadBookings}
      />
    );
  }

  return (
    <div>
      {/* Header */}
      <motion.section
        initial={{ opacity: 0, y: 22 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.55,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/[0.07] via-white/[0.035] to-transparent p-5 shadow-2xl shadow-black/20 backdrop-blur-xl sm:p-7"
      >
        <motion.div
          animate={{
            x: [0, 45, 0],
            y: [0, -25, 0],
            scale: [1, 1.16, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-violet-500/18 blur-[100px]"
        />

        <motion.div
          animate={{
            x: [0, -30, 0],
            scale: [1, 1.12, 1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-cyan-500/12 blur-[100px]"
        />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 }}
              className="mb-3 inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/10 px-3 py-1.5"
            >
              <motion.span
                animate={{
                  scale: [1, 1.35, 1],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                }}
                className="h-2 w-2 rounded-full bg-violet-400"
              />

              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-violet-300">
                Booking management
              </span>
            </motion.div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              {user?.role === 'artist'
                ? 'Booking requests'
                : 'My bookings'}
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
              {user?.role === 'artist'
                ? 'Review client requests, manage event progress and update each booking as work moves forward.'
                : 'Track your artist bookings, event schedules and current confirmation status.'}
            </p>
          </div>

          {user?.role === 'client' && (
            <motion.div
              whileHover={{
                y: -3,
                scale: 1.02,
              }}
              whileTap={{ scale: 0.97 }}
            >
              <Link
                to="/bookings/new"
                className="group relative inline-flex overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-violet-950/30"
              >
                <motion.span
                  initial={{ x: '-140%' }}
                  whileHover={{ x: '140%' }}
                  transition={{ duration: 0.7 }}
                  className="pointer-events-none absolute inset-y-0 w-16 -skew-x-12 bg-white/20 blur-sm"
                />

                <span className="relative flex items-center gap-2">
                  <span className="text-base">+</span>
                  New booking
                </span>
              </Link>
            </motion.div>
          )}
        </div>
      </motion.section>

      {/* Stats */}
      <motion.section
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="mb-7 grid grid-cols-2 gap-3 sm:grid-cols-3"
      >
        <motion.div
          variants={cardVariants}
          whileHover={{ y: -5 }}
          className="rounded-3xl border border-violet-400/15 bg-gradient-to-br from-violet-500/15 to-transparent p-5 shadow-xl shadow-black/10 backdrop-blur-xl"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
            Total bookings
          </p>

          <div className="mt-3 flex items-end justify-between">
            <p className="text-3xl font-black text-white">
              {bookings.length}
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-violet-500/15 text-lg text-violet-300">
              #
            </div>
          </div>
        </motion.div>

        <motion.div
          variants={cardVariants}
          whileHover={{ y: -5 }}
          className="rounded-3xl border border-cyan-400/15 bg-gradient-to-br from-cyan-500/15 to-transparent p-5 shadow-xl shadow-black/10 backdrop-blur-xl"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
            Active
          </p>

          <div className="mt-3 flex items-end justify-between">
            <p className="text-3xl font-black text-white">
              {activeBookings}
            </p>

            <motion.div
              animate={{
                scale: [1, 1.12, 1],
              }}
              transition={{
                duration: 2,
                repeat: Infinity,
              }}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-cyan-500/15 text-lg text-cyan-300"
            >
              →
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          variants={cardVariants}
          whileHover={{ y: -5 }}
          className="col-span-2 rounded-3xl border border-emerald-400/15 bg-gradient-to-br from-emerald-500/15 to-transparent p-5 shadow-xl shadow-black/10 backdrop-blur-xl sm:col-span-1"
        >
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
            Completed
          </p>

          <div className="mt-3 flex items-end justify-between">
            <p className="text-3xl font-black text-white">
              {statusCounts.completed || 0}
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-lg text-emerald-300">
              ✓
            </div>
          </div>
        </motion.div>
      </motion.section>

      {/* Status filters */}
      {bookings.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="mb-6 overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.035] p-2 backdrop-blur-xl"
        >
          <div className="flex min-w-max gap-1">
            {STATUS_ORDER.map((status) => {
              const isActive = activeStatus === status;

              return (
                <motion.button
                  key={status}
                  type="button"
                  onClick={() => setActiveStatus(status)}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className={`relative rounded-xl px-3.5 py-2.5 text-xs font-semibold transition sm:px-4 ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-500 hover:bg-white/[0.05] hover:text-slate-300'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="active-booking-filter"
                      transition={{
                        type: 'spring',
                        stiffness: 320,
                        damping: 28,
                      }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 shadow-lg shadow-violet-950/30"
                    />
                  )}

                  <span className="relative flex items-center gap-2">
                    {STATUS_LABELS[status]}

                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                        isActive
                          ? 'bg-white/15 text-white'
                          : 'bg-white/[0.05] text-slate-600'
                      }`}
                    >
                      {statusCounts[status] || 0}
                    </span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Action error */}
      <AnimatePresence>
        {actionError && (
          <motion.div
            initial={{
              opacity: 0,
              y: -10,
              scale: 0.98,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: -10,
              scale: 0.98,
            }}
            className="mb-5 flex items-start justify-between gap-4 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
          >
            <div className="flex items-start gap-3">
              <motion.span
                animate={{
                  rotate: [0, -8, 8, 0],
                }}
                transition={{ duration: 0.4 }}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-xs font-bold"
              >
                !
              </motion.span>

              <span>{actionError}</span>
            </div>

            <button
              type="button"
              onClick={() => setActionError('')}
              className="text-lg leading-none text-rose-300/60 transition hover:text-rose-200"
              aria-label="Dismiss error"
            >
              ×
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty state */}
      {bookings.length === 0 ? (
        <motion.div
          initial={{
            opacity: 0,
            y: 22,
            scale: 0.97,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          className="rounded-3xl border border-dashed border-white/15 bg-white/[0.035] px-5 py-16 text-center backdrop-blur-xl"
        >
          <motion.div
            animate={{
              y: [0, -7, 0],
              rotate: [0, 4, -4, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.05] text-2xl text-violet-300"
          >
            ♫
          </motion.div>

          <h2 className="mt-5 text-lg font-bold text-white">
            No bookings yet
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            {user?.role === 'client'
              ? 'Browse available artists and send your first booking request.'
              : 'New client booking requests will appear here when they are submitted.'}
          </p>

          {user?.role === 'client' && (
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="mt-5 inline-block"
            >
              <Link
                to="/artists"
                className="inline-flex rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-950/30"
              >
                Browse artists
              </Link>
            </motion.div>
          )}
        </motion.div>
      ) : filteredBookings.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl border border-dashed border-white/15 bg-white/[0.035] px-5 py-12 text-center"
        >
          <p className="text-sm text-slate-500">
            No {STATUS_LABELS[activeStatus]?.toLowerCase()} bookings
            found.
          </p>

          <button
            type="button"
            onClick={() => setActiveStatus('all')}
            className="mt-3 text-sm font-semibold text-violet-300 transition hover:text-violet-200"
          >
            Show all bookings
          </button>
        </motion.div>
      ) : (
        <AnimatePresence mode="popLayout">
          <motion.section
            key={activeStatus}
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-4"
          >
            {filteredBookings.map((booking, index) => {
              const duration = getDuration(booking);

              const displayName =
                user?.role === 'artist'
                  ? booking.clientName ||
                    booking.client_name ||
                    `Client #${
                      booking.clientId ||
                      booking.client_id ||
                      'Unknown'
                    }`
                  : booking.artistName ||
                    booking.artist_name ||
                    `Artist #${
                      booking.artistId ||
                      booking.artist_id ||
                      'Unknown'
                    }`;

              return (
                <motion.article
                  layout
                  key={booking.id}
                  variants={cardVariants}
                  exit="exit"
                  whileHover={{
                    y: -6,
                    borderColor: 'rgba(167,139,250,0.22)',
                  }}
                  className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] shadow-2xl shadow-black/10 backdrop-blur-xl"
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.18, 1],
                      opacity: [0.08, 0.16, 0.08],
                    }}
                    transition={{
                      duration: 5 + index * 0.3,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-violet-500 blur-[70px]"
                  />

                  <motion.div
                    initial={{ scaleY: 0 }}
                    whileHover={{ scaleY: 1 }}
                    className="absolute inset-y-0 left-0 w-0.5 origin-center bg-gradient-to-b from-violet-500 via-fuchsia-500 to-cyan-400"
                  />

                  <div className="relative p-5 sm:p-6">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <motion.div
                          whileHover={{
                            rotate: 5,
                            scale: 1.05,
                          }}
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 text-sm font-black text-white shadow-lg shadow-violet-950/30"
                        >
                          {String(index + 1).padStart(2, '0')}
                        </motion.div>

                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">
                            {user?.role === 'artist'
                              ? 'Client'
                              : 'Artist'}
                          </p>

                          <h2 className="mt-1 truncate text-lg font-black text-white transition group-hover:text-violet-200">
                            {displayName}
                          </h2>

                          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                            <span className="flex items-center gap-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />

                              {formatDate(
                                getBookingDate(booking),
                              )}
                            </span>

                            <span className="rounded-full border border-white/[0.07] bg-white/[0.035] px-2.5 py-1">
                              {duration !== null
                                ? `${Number(duration).toFixed(
                                    Number(duration) % 1 === 0
                                      ? 0
                                      : 1,
                                  )} hrs`
                                : 'Duration unavailable'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <StatusBadge status={booking.status} />
                    </div>

                    {booking.notes && (
                      <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4">
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">
                          Event notes
                        </p>

                        <p className="whitespace-pre-line text-sm leading-6 text-slate-400">
                          {booking.notes}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="relative border-t border-white/[0.07] bg-black/10 px-5 py-4 sm:px-6">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">
                        Available actions
                      </p>

                      <span className="text-[10px] font-medium text-slate-600">
                        Booking #{booking.id}
                      </span>
                    </div>

                    <StatusUpdate
                      booking={booking}
                      role={user?.role}
                      onUpdate={handleUpdate}
                    />
                  </div>
                </motion.article>
              );
            })}
          </motion.section>
        </AnimatePresence>
      )}
    </div>
  );
}
