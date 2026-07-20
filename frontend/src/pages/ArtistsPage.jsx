import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { artistsApi } from '../api';
import ErrorState from '../components/ErrorState';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';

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
    y: 26,
    scale: 0.97,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: 15,
    scale: 0.96,
    transition: {
      duration: 0.2,
    },
  },
};

const CATEGORY_STYLES = [
  'from-violet-500 to-fuchsia-500',
  'from-cyan-500 to-blue-500',
  'from-emerald-500 to-teal-500',
  'from-amber-500 to-orange-500',
  'from-rose-500 to-pink-500',
];

function getArtistInitials(name = 'Artist') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function getGradient(index) {
  return CATEGORY_STYLES[index % CATEGORY_STYLES.length];
}

export default function ArtistsPage() {
  const { user } = useAuth();

  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');

  async function load() {
    setLoading(true);
    setError('');

    try {
      const data = await artistsApi.list();
      setArtists(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err?.message || 'Unable to load artists.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    if (!normalizedQuery) {
      return artists;
    }

    return artists.filter((artist) => {
      return (
        (artist.name || '').toLowerCase().includes(normalizedQuery) ||
        (artist.category || '').toLowerCase().includes(normalizedQuery) ||
        (artist.location || '').toLowerCase().includes(normalizedQuery)
      );
    });
  }, [artists, query]);

  return (
    <div>
      {/* Page header */}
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
            scale: [1, 1.18, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-fuchsia-500/18 blur-[100px]"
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
          className="pointer-events-none absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-cyan-500/12 blur-[100px]"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.12 }}
              className="mb-3 inline-flex items-center gap-2 rounded-full border border-fuchsia-400/20 bg-fuchsia-500/10 px-3 py-1.5"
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
                className="h-2 w-2 rounded-full bg-fuchsia-400"
              />

              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-fuchsia-300">
                Artist discovery
              </span>
            </motion.div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              Find your next
              <span className="ml-2 bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
                perfect artist
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
              Browse talented artists, explore their specialties and choose the
              right performer for your next event.
            </p>
          </div>

          {/* Search */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{
              delay: 0.18,
              duration: 0.5,
            }}
            className="w-full lg:max-w-sm"
          >
            <label
              htmlFor="artist-search"
              className="mb-2 block text-xs font-bold uppercase tracking-[0.16em] text-slate-500"
            >
              Search artists
            </label>

            <div className="group relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-500 transition group-focus-within:text-violet-300">
                ⌕
              </span>

              <input
                id="artist-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Name, category or location"
                className="w-full rounded-2xl border border-white/10 bg-white/[0.055] py-3.5 pl-11 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400/40 focus:bg-white/[0.08] focus:ring-4 focus:ring-violet-500/10"
              />

              <AnimatePresence>
                {query && (
                  <motion.button
                    type="button"
                    onClick={() => setQuery('')}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/[0.07] text-sm text-slate-400 transition hover:bg-white/[0.12] hover:text-white"
                  >
                    ×
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </motion.section>

      {loading ? (
        <Spinner label="Loading artists..." />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <>
          {/* Results information */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <p className="text-sm font-semibold text-slate-200">
                {filtered.length}{' '}
                {filtered.length === 1 ? 'artist found' : 'artists found'}
              </p>

              {query && (
                <p className="mt-1 text-xs text-slate-500">
                  Results matching “{query}”
                </p>
              )}
            </div>

            <span className="w-fit rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-400">
              {artists.length} total artists
            </span>
          </motion.div>

          {filtered.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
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
                ⌕
              </motion.div>

              <h2 className="mt-5 text-lg font-bold text-white">
                No artists found
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                We could not find an artist matching your search. Try another
                name, category or location.
              </p>

              {query && (
                <motion.button
                  type="button"
                  onClick={() => setQuery('')}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className="mt-5 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500"
                >
                  Clear search
                </motion.button>
              )}
            </motion.div>
          ) : (
            <AnimatePresence mode="popLayout">
              <motion.div
                key={query}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
              >
                {filtered.map((artist, index) => {
                  const gradient = getGradient(index);
                  const initials = getArtistInitials(artist.name);

                  return (
                    <motion.article
                      layout
                      key={artist.id}
                      variants={cardVariants}
                      exit="exit"
                      whileHover={{
                        y: -9,
                        scale: 1.015,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 240,
                        damping: 22,
                      }}
                      className="group relative flex min-h-[330px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] shadow-2xl shadow-black/15 backdrop-blur-xl"
                    >
                      {/* Card glow */}
                      <motion.div
                        animate={{
                          scale: [1, 1.18, 1],
                          opacity: [0.12, 0.24, 0.12],
                        }}
                        transition={{
                          duration: 5 + index * 0.4,
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }}
                        className={`pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gradient-to-br ${gradient} blur-[65px]`}
                      />

                      {/* Top profile area */}
                      <div className="relative border-b border-white/[0.07] p-5">
                        <div className="flex items-start justify-between gap-4">
                          <motion.div
                            whileHover={{
                              rotate: 5,
                              scale: 1.06,
                            }}
                            className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-lg font-black text-white shadow-xl shadow-black/20`}
                          >
                            {initials || 'A'}
                          </motion.div>

                          <span className="max-w-[160px] truncate rounded-full border border-white/10 bg-white/[0.07] px-3 py-1.5 text-xs font-semibold text-slate-300">
                            {artist.category || 'Artist'}
                          </span>
                        </div>

                        <h2 className="mt-5 truncate text-xl font-black tracking-tight text-white transition group-hover:text-violet-200">
                          {artist.name}
                        </h2>

                        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                          <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                          <span className="truncate">
                            {artist.location || 'Location unavailable'}
                          </span>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="relative flex flex-1 flex-col p-5">
                        <p className="line-clamp-3 flex-1 text-sm leading-6 text-slate-400">
                          {artist.bio ||
                            'Discover this artist and explore their reviews and booking availability.'}
                        </p>

                        <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/[0.07] bg-white/[0.035] p-3.5">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-600">
                              Starting rate
                            </p>

                            <p className="mt-1 text-lg font-black text-white">
                              ${artist.hourlyRate ?? 0}
                              <span className="ml-1 text-xs font-medium text-slate-500">
                                / hr
                              </span>
                            </p>
                          </div>

                          <div
                            className={`flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br ${gradient} text-sm font-black text-white shadow-lg shadow-black/20`}
                          >
                            $
                          </div>
                        </div>

                        <div className="mt-4 flex gap-2.5">
                          <motion.div
                            whileHover={{ y: -2 }}
                            whileTap={{ scale: 0.97 }}
                            className="flex-1"
                          >
                            <Link
                              to={`/artists/${artist.id}/reviews`}
                              className="flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-violet-400/25 hover:bg-white/[0.08] hover:text-white"
                            >
                              Reviews
                            </Link>
                          </motion.div>

                          {user?.role === 'client' && (
                            <motion.div
                              whileHover={{ y: -2 }}
                              whileTap={{ scale: 0.97 }}
                              className="flex-1"
                            >
                              <Link
                                to="/bookings/new"
                                state={{
                                  artistId: artist.id,
                                  artistName: artist.name,
                                }}
                                className={`relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-gradient-to-r ${gradient} px-3 py-2.5 text-sm font-bold text-white shadow-lg shadow-black/20`}
                              >
                                <motion.span
                                  initial={{ x: '-140%' }}
                                  whileHover={{ x: '140%' }}
                                  transition={{ duration: 0.65 }}
                                  className="pointer-events-none absolute inset-y-0 w-14 -skew-x-12 bg-white/20 blur-sm"
                                />

                                <span className="relative">Book artist</span>
                              </Link>
                            </motion.div>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          )}
        </>
      )}
    </div>
  );
}
