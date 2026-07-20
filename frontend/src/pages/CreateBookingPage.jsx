import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import {
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router-dom';
import { artistsApi, bookingsApi } from '../api';
import ErrorState from '../components/ErrorState';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

const fieldVariants = {
  hidden: {
    opacity: 0,
    y: 18,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.42,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const formVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

export default function CreateBookingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const preselectedArtist =
    searchParams.get('artistId') ||
    location.state?.artistId?.toString() ||
    '';

  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [form, setForm] = useState({
    artistId: preselectedArtist,
    eventDate: '',
    durationHours: 2,
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadArtists() {
      setLoading(true);
      setLoadError('');

      try {
        const data = await artistsApi.list();

        if (active) {
          setArtists(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) {
          setLoadError(err?.message || 'Unable to load artists.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadArtists();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (preselectedArtist) {
      setForm((current) => ({
        ...current,
        artistId: preselectedArtist,
      }));
    }
  }, [preselectedArtist]);

  const selectedArtist = useMemo(() => {
    return artists.find(
      (artist) => String(artist.id) === String(form.artistId),
    );
  }, [artists, form.artistId]);

  const eventPreview = useMemo(() => {
    if (!form.eventDate) return null;

    const start = new Date(form.eventDate);
    const duration = Number(form.durationHours);

    if (
      Number.isNaN(start.getTime()) ||
      !Number.isFinite(duration) ||
      duration < 1
    ) {
      return null;
    }

    const end = new Date(
      start.getTime() + duration * 60 * 60 * 1000,
    );

    return {
      start,
      end,
    };
  }, [form.eventDate, form.durationHours]);

  function update(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    if (formError) {
      setFormError('');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    if (!form.artistId) {
      setFormError('Please choose an artist.');
      return;
    }

    if (!form.eventDate) {
      setFormError('Please choose an event date and time.');
      return;
    }

    const eventStart = new Date(form.eventDate);

    if (
      Number.isNaN(eventStart.getTime()) ||
      eventStart.getTime() <= Date.now()
    ) {
      setFormError('Please choose a valid future event date.');
      return;
    }

    const durationHours = Number(form.durationHours);

    if (
      !Number.isFinite(durationHours) ||
      durationHours < 1 ||
      durationHours > 24
    ) {
      setFormError('Duration must be between 1 and 24 hours.');
      return;
    }

    if (!form.notes.trim()) {
      setFormError('Please add notes about your event.');
      return;
    }

    setSubmitting(true);

    try {
      const eventEnd = new Date(
        eventStart.getTime() + durationHours * 60 * 60 * 1000,
      );

      await bookingsApi.create({
        artist_id: Number(form.artistId),
        event_start: eventStart.toISOString(),
        event_end: eventEnd.toISOString(),
        notes: form.notes.trim(),
      });

      navigate('/bookings');
    } catch (err) {
      setFormError(err?.message || 'Unable to create booking.');
    } finally {
      setSubmitting(false);
    }
  }

  if (user?.role !== 'client') {
    return (
      <ErrorState message="Only clients can create bookings. Sign in with a client account to book an artist." />
    );
  }

  if (loading) {
    return <Spinner label="Loading artists..." />;
  }

  if (loadError) {
    return (
      <ErrorState
        message={loadError}
        onRetry={() => window.location.reload()}
      />
    );
  }

  return (
    <div className="mx-auto max-w-6xl">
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

        <div className="relative">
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
              New booking request
            </span>
          </motion.div>

          <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
            Plan your next
            <span className="ml-2 bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
              unforgettable event
            </span>
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">
            Choose an artist, schedule your event and provide the details they
            need to review your booking request.
          </p>
        </div>
      </motion.section>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Form */}
        <motion.form
          onSubmit={handleSubmit}
          variants={formVariants}
          initial="hidden"
          animate="visible"
          className="rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-2xl shadow-black/15 backdrop-blur-xl sm:p-7"
        >
          <motion.div variants={fieldVariants}>
            <label
              htmlFor="artist"
              className="mb-2 block text-sm font-semibold text-slate-200"
            >
              Artist
            </label>

            <div className="group relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-violet-300">
                ♫
              </span>

              <select
                id="artist"
                value={form.artistId}
                onChange={(event) =>
                  update('artistId', event.target.value)
                }
                className="w-full appearance-none rounded-2xl border border-white/10 bg-slate-900/70 py-3.5 pl-11 pr-12 text-sm text-white outline-none transition focus:border-violet-400/40 focus:bg-slate-900 focus:ring-4 focus:ring-violet-500/10"
              >
                <option value="">Select an artist...</option>

                {artists.map((artist) => (
                  <option key={artist.id} value={artist.id}>
                    {artist.name}
                    {artist.category ? ` — ${artist.category}` : ''}
                  </option>
                ))}
              </select>

              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-500">
                ▼
              </span>
            </div>
          </motion.div>

          <motion.div
            variants={fieldVariants}
            className="mt-5 grid gap-5 sm:grid-cols-2"
          >
            <div>
              <label
                htmlFor="eventDate"
                className="mb-2 block text-sm font-semibold text-slate-200"
              >
                Event date and time
              </label>

              <input
                id="eventDate"
                type="datetime-local"
                value={form.eventDate}
                onChange={(event) =>
                  update('eventDate', event.target.value)
                }
                className="w-full rounded-2xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-sm text-white outline-none transition focus:border-violet-400/40 focus:bg-white/[0.08] focus:ring-4 focus:ring-violet-500/10 [color-scheme:dark]"
              />
            </div>

            <div>
              <label
                htmlFor="duration"
                className="mb-2 block text-sm font-semibold text-slate-200"
              >
                Duration
              </label>

              <div className="relative">
                <input
                  id="duration"
                  type="number"
                  min="1"
                  max="24"
                  value={form.durationHours}
                  onChange={(event) =>
                    update('durationHours', event.target.value)
                  }
                  className="w-full rounded-2xl border border-white/10 bg-white/[0.055] px-4 py-3.5 pr-20 text-sm text-white outline-none transition focus:border-violet-400/40 focus:bg-white/[0.08] focus:ring-4 focus:ring-violet-500/10"
                />

                <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                  hours
                </span>
              </div>
            </div>
          </motion.div>

          <motion.div variants={fieldVariants} className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="notes"
                className="block text-sm font-semibold text-slate-200"
              >
                Event notes
              </label>

              <span className="text-xs text-slate-600">
                {form.notes.length} characters
              </span>
            </div>

            <textarea
              id="notes"
              required
              rows={5}
              value={form.notes}
              onChange={(event) => update('notes', event.target.value)}
              placeholder="Tell the artist about the venue, audience, event type and any special requirements..."
              className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.055] px-4 py-3.5 text-sm leading-6 text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/40 focus:bg-white/[0.08] focus:ring-4 focus:ring-violet-500/10"
            />
          </motion.div>

          <AnimatePresence>
            {formError && (
              <motion.div
                initial={{
                  opacity: 0,
                  y: -8,
                  scale: 0.98,
                }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  y: -8,
                  scale: 0.98,
                }}
                className="mt-5 flex items-start gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
              >
                <motion.span
                  animate={{
                    rotate: [0, -8, 8, 0],
                  }}
                  className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-xs font-bold"
                >
                  !
                </motion.span>

                <span>{formError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <motion.div
            variants={fieldVariants}
            className="mt-7 flex flex-col-reverse gap-3 border-t border-white/[0.07] pt-6 sm:flex-row sm:justify-end"
          >
            <motion.button
              type="button"
              onClick={() => navigate(-1)}
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              className="rounded-2xl border border-white/10 bg-white/[0.045] px-5 py-3 text-sm font-semibold text-slate-300 transition hover:border-white/20 hover:bg-white/[0.08] hover:text-white"
            >
              Cancel
            </motion.button>

            <motion.button
              type="submit"
              disabled={submitting}
              whileHover={
                submitting
                  ? undefined
                  : {
                      y: -2,
                      scale: 1.01,
                      boxShadow:
                        '0 16px 40px rgba(139,92,246,0.28)',
                    }
              }
              whileTap={submitting ? undefined : { scale: 0.97 }}
              className="group relative min-w-[170px] overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 via-fuchsia-600 to-cyan-500 px-5 py-3 text-sm font-bold text-white shadow-xl shadow-violet-950/30 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <motion.span
                aria-hidden="true"
                initial={{ x: '-140%' }}
                whileHover={{ x: '140%' }}
                transition={{ duration: 0.7 }}
                className="pointer-events-none absolute inset-y-0 w-16 -skew-x-12 bg-white/20 blur-sm"
              />

              <span className="relative flex items-center justify-center gap-2">
                {submitting && (
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                    className="h-4 w-4 rounded-full border-2 border-white/30 border-t-white"
                  />
                )}

                {submitting ? 'Creating...' : 'Create booking'}
              </span>
            </motion.button>
          </motion.div>
        </motion.form>

        {/* Booking preview */}
        <motion.aside
          initial={{ opacity: 0, x: 25 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{
            delay: 0.2,
            duration: 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="h-fit rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-2xl shadow-black/15 backdrop-blur-xl lg:sticky lg:top-28"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">
                Booking preview
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Review your event details
              </p>
            </div>

            <motion.div
              animate={{
                rotate: [0, 6, -6, 0],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-cyan-500 text-lg text-white shadow-lg shadow-violet-950/30"
            >
              ♪
            </motion.div>
          </div>

          <div className="mt-5 space-y-3">
            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">
                Artist
              </p>

              <AnimatePresence mode="wait">
                <motion.p
                  key={selectedArtist?.id || 'none'}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="mt-2 text-sm font-bold text-white"
                >
                  {selectedArtist?.name || 'Not selected'}
                </motion.p>
              </AnimatePresence>

              {selectedArtist?.category && (
                <p className="mt-1 text-xs text-violet-300">
                  {selectedArtist.category}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-white/[0.035] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-600">
                Event schedule
              </p>

              {eventPreview ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-2"
                >
                  <p className="text-sm font-bold text-white">
                    {eventPreview.start.toLocaleDateString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    {eventPreview.start.toLocaleTimeString(undefined, {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    {' – '}
                    {eventPreview.end.toLocaleTimeString(undefined, {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </motion.div>
              ) : (
                <p className="mt-2 text-sm text-slate-500">
                  Date not selected
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-cyan-400/15 bg-cyan-500/[0.06] p-4">
              <p className="text-xs leading-5 text-slate-400">
                The artist will receive this request and can confirm or cancel
                it from their dashboard.
              </p>
            </div>
          </div>
        </motion.aside>
      </div>
    </div>
  );
}
