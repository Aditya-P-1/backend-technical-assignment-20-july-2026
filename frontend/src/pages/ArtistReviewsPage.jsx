import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { artistsApi } from '../api';
import ErrorState from '../components/ErrorState';
import Spinner from '../components/Spinner';

const LIMIT = 5;

const listVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
    },
  },
};

const reviewVariants = {
  hidden: {
    opacity: 0,
    y: 22,
    scale: 0.98,
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
    },
  },
  exit: {
    opacity: 0,
    y: -12,
    scale: 0.98,
  },
};

function Stars({ score = 0, size = 'text-base' }) {
  const normalizedScore = Math.max(0, Math.min(5, Math.round(score)));

  return (
    <span
      className={`inline-flex items-center gap-0.5 ${size}`}
      aria-label={`${normalizedScore} out of 5`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <motion.span
          key={star}
          initial={{ opacity: 0, scale: 0, rotate: -20 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{
            delay: star * 0.05,
            type: 'spring',
            stiffness: 280,
            damping: 18,
          }}
          className={
            star <= normalizedScore
              ? 'text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.35)]'
              : 'text-slate-700'
          }
        >
          ★
        </motion.span>
      ))}
    </span>
  );
}

export default function ArtistReviewsPage() {
  const { id } = useParams();

  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function load(targetPage) {
    setLoading(true);
    setError('');

    try {
      const response = await artistsApi.reviews(id, {
        page: targetPage,
        limit: LIMIT,
      });

      setData(response);
    } catch (err) {
      setError(err?.message || 'Unable to load artist reviews.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, page]);

  const summary = data?.summary || {
    average: 0,
    total: 0,
    distribution: {},
  };

  const pagination = data?.pagination;
  const reviews = data?.reviews || [];

  const maxDistribution = useMemo(() => {
    return Math.max(
      1,
      ...Object.values(summary.distribution || {}).map(Number),
    );
  }, [summary.distribution]);

  function changePage(nextPage) {
    setPage(nextPage);
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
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
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-amber-500/15 blur-[100px]"
        />

        <motion.div
          animate={{
            x: [0, -30, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="pointer-events-none absolute -bottom-32 left-1/4 h-64 w-64 rounded-full bg-violet-500/12 blur-[100px]"
        />

        <div className="relative">
          <motion.div
            whileHover={{ x: -3 }}
            whileTap={{ scale: 0.97 }}
            className="inline-block"
          >
            <Link
              to="/artists"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.045] px-3 py-2 text-sm font-semibold text-slate-400 transition hover:border-violet-400/25 hover:bg-white/[0.08] hover:text-violet-300"
            >
              <span aria-hidden="true">←</span>
              Back to artists
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mt-6"
          >
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-500/10 px-3 py-1.5">
              <motion.span
                animate={{
                  scale: [1, 1.35, 1],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                }}
                className="h-2 w-2 rounded-full bg-amber-400"
              />

              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">
                Verified feedback
              </span>
            </div>

            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              Artist
              <span className="ml-2 bg-gradient-to-r from-amber-300 via-orange-300 to-violet-300 bg-clip-text text-transparent">
                reviews
              </span>
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
              Honest feedback from clients whose bookings were successfully
              completed.
            </p>
          </motion.div>
        </div>
      </motion.section>

      {loading ? (
        <Spinner label="Loading reviews..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => load(page)} />
      ) : (
        <>
          {/* Review summary */}
          <motion.section
            initial="hidden"
            animate="visible"
            variants={listVariants}
            className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3"
          >
            <motion.div
              variants={reviewVariants}
              whileHover={{
                y: -6,
                scale: 1.015,
              }}
              className="relative flex min-h-[250px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-amber-400/20 bg-gradient-to-br from-amber-500/15 via-white/[0.045] to-transparent p-6 text-center shadow-2xl shadow-black/15 backdrop-blur-xl"
            >
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.12, 0.25, 0.12],
                }}
                transition={{
                  duration: 4,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="pointer-events-none absolute -top-12 h-40 w-40 rounded-full bg-amber-400 blur-[70px]"
              />

              <div className="relative">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300/80">
                  Average rating
                </p>

                <motion.p
                  initial={{ opacity: 0, scale: 0.75 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    delay: 0.2,
                    type: 'spring',
                    stiffness: 220,
                  }}
                  className="mt-3 text-6xl font-black tracking-tight text-white"
                >
                  {Number(summary.average || 0).toFixed(2)}
                </motion.p>

                <div className="mt-3">
                  <Stars
                    score={Math.round(summary.average || 0)}
                    size="text-xl"
                  />
                </div>

                <p className="mt-3 text-sm text-slate-500">
                  Based on{' '}
                  <span className="font-semibold text-slate-300">
                    {summary.total}
                  </span>{' '}
                  review{summary.total === 1 ? '' : 's'}
                </p>
              </div>
            </motion.div>

            <motion.div
              variants={reviewVariants}
              className="relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-2xl shadow-black/15 backdrop-blur-xl sm:p-6 md:col-span-2"
            >
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Score distribution
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Breakdown of all submitted ratings
                  </p>
                </div>

                <span className="rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-xs font-semibold text-slate-400">
                  {summary.total} total
                </span>
              </div>

              <div className="space-y-4">
                {[5, 4, 3, 2, 1].map((score, index) => {
                  const count = Number(summary.distribution?.[score] || 0);
                  const width = (count / maxDistribution) * 100;

                  return (
                    <motion.div
                      key={score}
                      initial={{ opacity: 0, x: -18 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        delay: 0.18 + index * 0.08,
                      }}
                      className="flex items-center gap-3"
                    >
                      <div className="flex w-10 items-center gap-1 text-sm font-semibold text-slate-300">
                        <span>{score}</span>
                        <span className="text-amber-400">★</span>
                      </div>

                      <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${width}%` }}
                          transition={{
                            delay: 0.25 + index * 0.08,
                            duration: 0.8,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="h-full rounded-full bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-300 shadow-[0_0_14px_rgba(251,191,36,0.25)]"
                        />
                      </div>

                      <span className="w-8 text-right text-sm font-semibold text-slate-500">
                        {count}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </motion.section>

          {/* Reviews */}
          {reviews.length === 0 ? (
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
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.05] text-2xl text-amber-300"
              >
                ★
              </motion.div>

              <h2 className="mt-5 text-lg font-bold text-white">
                No reviews yet
              </h2>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                Reviews will appear here after clients complete their bookings
                and share feedback.
              </p>
            </motion.div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.section
                key={page}
                variants={listVariants}
                initial="hidden"
                animate="visible"
                exit="hidden"
                className="space-y-4"
              >
                {reviews.map((review, index) => (
                  <motion.article
                    key={review.id}
                    variants={reviewVariants}
                    whileHover={{
                      y: -5,
                      borderColor: 'rgba(251,191,36,0.22)',
                    }}
                    className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.045] p-5 shadow-xl shadow-black/10 backdrop-blur-xl transition sm:p-6"
                  >
                    <motion.div
                      initial={{ scaleY: 0 }}
                      whileHover={{ scaleY: 1 }}
                      className="absolute inset-y-0 left-0 w-0.5 origin-center bg-gradient-to-b from-amber-400 to-orange-500"
                    />

                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex min-w-0 items-start gap-4">
                        <motion.div
                          whileHover={{
                            rotate: 5,
                            scale: 1.06,
                          }}
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 text-sm font-black text-white shadow-lg shadow-amber-950/30"
                        >
                          {String(index + 1).padStart(2, '0')}
                        </motion.div>

                        <div className="min-w-0">
                          <Stars score={review.score} />

                          <p className="mt-3 text-sm leading-7 text-slate-300">
                            {review.comment || 'No written feedback provided.'}
                          </p>
                        </div>
                      </div>

                      <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-xs font-medium text-slate-500">
                        {review.createdAt
                          ? new Date(review.createdAt).toLocaleDateString(
                              undefined,
                              {
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric',
                              },
                            )
                          : 'Date unavailable'}
                      </span>
                    </div>
                  </motion.article>
                ))}
              </motion.section>
            </AnimatePresence>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
              className="mt-8 flex flex-col items-center justify-center gap-4 rounded-3xl border border-white/10 bg-white/[0.035] p-4 backdrop-blur-xl sm:flex-row"
            >
              <motion.button
                type="button"
                disabled={page <= 1}
                onClick={() => changePage(page - 1)}
                whileHover={page <= 1 ? undefined : { x: -3, scale: 1.02 }}
                whileTap={page <= 1 ? undefined : { scale: 0.97 }}
                className="w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-violet-400/25 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-35 sm:w-auto"
              >
                ← Previous
              </motion.button>

              <div className="flex items-center gap-2 text-sm text-slate-500">
                <span>Page</span>

                <span className="flex h-9 min-w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 px-3 font-bold text-white shadow-lg shadow-violet-950/30">
                  {pagination.page}
                </span>

                <span>of {pagination.totalPages}</span>
              </div>

              <motion.button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => changePage(page + 1)}
                whileHover={
                  page >= pagination.totalPages
                    ? undefined
                    : { x: 3, scale: 1.02 }
                }
                whileTap={
                  page >= pagination.totalPages
                    ? undefined
                    : { scale: 0.97 }
                }
                className="w-full rounded-xl border border-white/10 bg-white/[0.045] px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-violet-400/25 hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-35 sm:w-auto"
              >
                Next →
              </motion.button>
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}
