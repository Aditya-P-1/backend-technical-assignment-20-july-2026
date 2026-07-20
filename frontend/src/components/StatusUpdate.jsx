import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { STATUS_LABELS, availableActions } from '../lib/bookingStatus';

const ACTION_STYLES = {
  confirmed:
    'border border-violet-400/20 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-violet-950/30',
  in_progress:
    'border border-indigo-400/20 bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-indigo-950/30',
  completed:
    'border border-emerald-400/20 bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-emerald-950/30',
  cancelled:
    'border border-rose-400/20 bg-rose-500/10 text-rose-200 shadow-rose-950/20 hover:bg-rose-500/20',
};

/**
 * Renders valid status-change buttons based on booking status and user role.
 */
export default function StatusUpdate({ booking, role, onUpdate }) {
  const [pending, setPending] = useState(null);
  const actions = availableActions(booking.status, role);

  async function handleClick(status) {
    if (pending) return;

    setPending(status);

    try {
      await onUpdate(booking.id, status);
    } finally {
      setPending(null);
    }
  }

  if (actions.length === 0) {
    return (
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-500"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-slate-600" />
        No actions available
      </motion.span>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.08,
          },
        },
      }}
      className="flex flex-wrap gap-2"
    >
      {actions.map((status) => {
        const isLoading = pending === status;
        const isDisabled = pending !== null;

        return (
          <motion.button
            key={status}
            type="button"
            disabled={isDisabled}
            onClick={() => handleClick(status)}
            variants={{
              hidden: {
                opacity: 0,
                y: 10,
                scale: 0.94,
              },
              visible: {
                opacity: 1,
                y: 0,
                scale: 1,
              },
            }}
            transition={{
              duration: 0.3,
              ease: [0.22, 1, 0.36, 1],
            }}
            whileHover={
              isDisabled
                ? undefined
                : {
                    y: -2,
                    scale: 1.03,
                  }
            }
            whileTap={
              isDisabled
                ? undefined
                : {
                    scale: 0.96,
                  }
            }
            className={`relative min-w-[96px] overflow-hidden rounded-xl px-3.5 py-2 text-xs font-semibold shadow-lg transition disabled:cursor-not-allowed disabled:opacity-50 ${
              ACTION_STYLES[status] ||
              'border border-slate-400/20 bg-slate-700 text-white shadow-slate-950/30'
            }`}
          >
            <motion.span
              aria-hidden="true"
              initial={{ x: '-120%' }}
              whileHover={{ x: '120%' }}
              transition={{ duration: 0.6 }}
              className="pointer-events-none absolute inset-y-0 w-10 -skew-x-12 bg-white/15 blur-sm"
            />

            <span className="relative flex items-center justify-center gap-2">
              <AnimatePresence mode="wait" initial={false}>
                {isLoading ? (
                  <motion.span
                    key="loading"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    className="flex items-center gap-2"
                  >
                    <motion.span
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 0.8,
                        repeat: Infinity,
                        ease: 'linear',
                      }}
                      className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white"
                    />

                    Updating
                  </motion.span>
                ) : (
                  <motion.span
                    key="label"
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                  >
                    {STATUS_LABELS[status] || status}
                  </motion.span>
                )}
              </AnimatePresence>
            </span>
          </motion.button>
        );
      })}
    </motion.div>
  );
}