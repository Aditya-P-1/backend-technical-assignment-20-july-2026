
import { motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingsApi } from '../api';
import ErrorState from '../components/ErrorState';
import Spinner from '../components/Spinner';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { STATUS_LABELS } from '../lib/bookingStatus';

const STATUS_ORDER = [
  'pending',
  'confirmed',
  'in_progress',
  'completed',
  'cancelled',
];

const STATUS_CONFIG = {
  pending: {
    accent: 'from-amber-500/25 to-orange-500/5',
    border: 'border-amber-400/20',
    glow: 'bg-amber-500',
    text: 'text-amber-300',
    icon: '○',
  },
  confirmed: {
    accent: 'from-violet-500/25 to-fuchsia-500/5',
    border: 'border-violet-400/20',
    glow: 'bg-violet-500',
    text: 'text-violet-300',
    icon: '✓',
  },
  in_progress: {
    accent: 'from-blue-500/25 to-cyan-500/5',
    border: 'border-blue-400/20',
    glow: 'bg-blue-500',
    text: 'text-blue-300',
    icon: '→',
  },
  completed: {
    accent: 'from-emerald-500/25 to-teal-500/5',
    border: 'border-emerald-400/20',
    glow: 'bg-emerald-500',
    text: 'text-emerald-300',
    icon: '✓',
  },
  cancelled: {
    accent: 'from-rose-500/20 to-red-500/5',
    border: 'border-rose-400/20',
    glow: 'bg-rose-500',
    text: 'text-rose-300',
    icon: '×',
  },
};

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function DashboardPage() {
  const { user } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load() {
    setLoading(true);
    setError('');

    try {
      const data = await bookingsApi.list();
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'Unable to load dashboard data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(() => {
    return STATUS_ORDER.reduce((accumulator, status) => {
      accumulator[status] = bookings.filter(
        (booking) => booking.status === status,
      ).length;

      return accumulator;
    }, {});
  }, [bookings]);

  const recentBookings = useMemo(() => {
    return [...bookings]
      .sort(
        (first, second) =>
          new Date(second.event_start).getTime() -
          new Date(first.event_start).getTime(),
      )
      .slice(0, 5);
  }, [bookings]);

  const activeBookings =
    counts.pending + counts.confirmed + counts.in_progress;

  const completionRate =
    bookings.length > 0
      ? Math.round((counts.completed / bookings.length) * 100)
      : 0;

  return (
    <div className="relative">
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
            x: [0, 40, 0],
            y: [0, -20, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-violet-500/20 blur-[90px]"
        />

        <motion.div
          animate={{
            x: [0, -25, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 11,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute -bottom-28 left-1/3 h-56 w-56 rounded-full bg-cyan-500/10 blur-[85px]"
        />

        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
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
                Booking overview
              </span>
            </motion.div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              Welcome back,
              <span className="ml-2 bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                {user?.name || 'there'}
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
              Track every booking, monitor status changes and keep your events
              moving smoothly.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {user?.role === 'client' && (
              <motion.div
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                <Link
                  to="/bookings/new"
                  className="relative inline-flex overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-violet-950/30"
                >
                  <motion.span
                    initial={{ x: '-140%' }}
                    whileHover={{ x: '140%' }}
                    transition={{ duration: 0.7 }}
                    className="pointer-events-none absolute inset-y-0 w-16 -skew-x-12 bg-white/20 blur-sm"
                  />

                  <span className="relative">New booking</span>
                </Link>
              </motion.div>
            )}

            <motion.div
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
            >
              <Link
                to="/bookings"
                className="inline-flex rounded-2xl border border-white/10 bg-white/[0.055] px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-violet-400/25 hover:bg-white/[0.09]"
              >
                View all
              </Link>
            </motion.div>
          </div>
        </div>
      </motion.section>

      {loading ? (
        <Spinner label="Loading dashboard..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          {/* Summary cards */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
          >
            {STATUS_ORDER.map((status) => {
              const config = STATUS_CONFIG[status];

              return (
                <motion.div
                  key={status}
                  variants={itemVariants}
                  whileHover={{
                    y: -7,
                    scale: 1.02,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 20,
                  }}
                  className={`group relative overflow-hidden rounded-3xl border bg-gradient-to-br p-4 shadow-xl shadow-black/10 backdrop-blur-xl sm:p-5 ${config.accent} ${config.border}`}
                >
                  <motion.div
                    animate={{
                      scale: [1, 1.2, 1],
                      opacity: [0.08, 0.17, 0.08],
                    }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className={`pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full blur-3xl ${config.glow}`}
                  />

                  <div className="relative flex items-start justify-between gap-3">
                    <div>
                      <motion.p
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                          delay: 0.25,
                          type: 'spring',
                          stiffness: 220,
                        }}
                        className="text-3xl font-black tracking-tight text-white"
                      >
                        {counts[status]}
                      </motion.p>

                      <p className="mt-2 text-xs font-semibold text-slate-400">
                        {STATUS_LABELS[status]}
                      </p>
                    </div>

                    <div
                      className={`flex h-9 w-9 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.07] text-base font-black ${config.text}`}
                    >
                      {config.icon}
                    </div>
                  </div>

                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{
                      delay: 0.35,
                      duration: 0.65,
                    }}
                    className={`mt-4 h-0.5 origin-left rounded-full opacity-50 ${config.glow}`}
                  />
                </motion.div>
              );
            })}
          </motion.section>

          {/* Secondary stats */}
          <motion.section
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="mb-8 grid gap-4 md:grid-cols-3"
          >
            <motion.div
              variants={itemVariants}
              whileHover={{ y: -4 }}
              className="rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/10 backdrop-blur-xl"
            >
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                Total bookings
              </p>

              <div className="mt-3 flex items-end justify-between">
                <p className="text-3xl font-black text-white">
                  {bookings.length}
                </p>

                <span className="rounded-xl bg-violet-500/10 px-2.5 py-1 text-xs font-semibold text-violet-300">
                  All time
                </span>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              whileHover={{ y: -4 }}
              className="rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/10 backdrop-blur-xl"
            >
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                Active bookings
              </p>

              <div className="mt-3 flex items-end justify-between">
                <p className="text-3xl font-black text-white">
                  {activeBookings}
                </p>

                <span className="rounded-xl bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300">
                  In pipeline
                </span>
              </div>
            </motion.div>

            <motion.div
              variants={itemVariants}
              whileHover={{ y: -4 }}
              className="rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/10 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
                  Completion rate
                </p>

                <span className="text-xs font-bold text-emerald-300">
                  {completionRate}%
                </span>
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/[0.07]">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${completionRate}%` }}
                  transition={{
                    delay: 0.35,
                    duration: 0.9,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-400"
                />
              </div>

              <p className="mt-3 text-xs text-slate-500">
                Based on completed bookings
              </p>
            </motion.div>
          </motion.section>

          {/* Recent bookings */}
          <motion.section
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.25,
              duration: 0.55,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] shadow-2xl shadow-black/15 backdrop-blur-xl"
          >
            <div className="flex flex-col gap-3 border-b border-white/[0.07] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div>
                <h2 className="text-lg font-bold text-white">
                  Recent bookings
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Your five most recent booking activities
                </p>
              </div>

              <Link
                to="/bookings"
                className="w-fit text-sm font-semibold text-violet-300 transition hover:text-violet-200"
              >
                View all bookings →
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.97 }}
                animate={{ opacity: 1, scale: 1 }}
                className="px-5 py-14 text-center"
              >
                <motion.div
                  animate={{
                    y: [0, -6, 0],
                  }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.045] text-2xl text-violet-300"
                >
                  +
                </motion.div>

                <h3 className="mt-5 text-base font-bold text-white">
                  No bookings yet
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                  Your latest booking activity will appear here once a booking
                  is created.
                </p>

                {user?.role === 'client' && (
                  <motion.div
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="mt-5 inline-block"
                  >
                    <Link
                      to="/bookings/new"
                      className="inline-flex rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
                    >
                      Create first booking
                    </Link>
                  </motion.div>
                )}
              </motion.div>
            ) : (
              <motion.ul
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="divide-y divide-white/[0.06]"
              >
                {recentBookings.map((booking, index) => (
                  <motion.li
                    key={booking.id}
                    variants={itemVariants}
                    whileHover={{
                      backgroundColor: 'rgba(255,255,255,0.045)',
                    }}
                    className="group relative flex flex-col gap-4 px-5 py-4 transition sm:flex-row sm:items-center sm:justify-between sm:px-6"
                  >
                    <motion.div
                      initial={{ scaleY: 0 }}
                      whileHover={{ scaleY: 1 }}
                      className="absolute inset-y-0 left-0 w-0.5 origin-center bg-gradient-to-b from-violet-500 to-cyan-400"
                    />

                    <div className="flex min-w-0 items-center gap-4">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/20 to-cyan-500/10 text-sm font-black text-violet-200">
                        {String(index + 1).padStart(2, '0')}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-100 transition group-hover:text-white">
                          Booking #{booking.id}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {booking.event_start
                            ? new Date(booking.event_start).toLocaleString()
                            : 'Date not available'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <StatusBadge status={booking.status} />

                      <Link
                        to="/bookings"
                        className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-400 transition hover:border-violet-400/25 hover:text-violet-300"
                      >
                        Details
                      </Link>
                    </div>
                  </motion.li>
                ))}
              </motion.ul>
            )}
          </motion.section>
        </>
      )}
    </div>
  );
}
