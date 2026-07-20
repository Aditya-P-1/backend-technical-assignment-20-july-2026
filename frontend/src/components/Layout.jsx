import { AnimatePresence, motion } from 'framer-motion';
import {
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/artists', label: 'Artists' },
  { to: '/bookings', label: 'Bookings' },
];

const pageVariants = {
  initial: {
    opacity: 0,
    y: 18,
    filter: 'blur(6px)',
  },
  animate: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
  },
  exit: {
    opacity: 0,
    y: -12,
    filter: 'blur(4px)',
  },
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-950 text-slate-100">
      {/* Background decoration */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <motion.div
          animate={{
            x: [0, 80, 0],
            y: [0, 50, 0],
            scale: [1, 1.15, 1],
          }}
          transition={{
            duration: 14,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -left-32 -top-32 h-[420px] w-[420px] rounded-full bg-violet-600/20 blur-[110px]"
        />

        <motion.div
          animate={{
            x: [0, -70, 0],
            y: [0, -40, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 17,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute -right-32 top-1/3 h-[460px] w-[460px] rounded-full bg-cyan-500/15 blur-[120px]"
        />

        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)',
            backgroundSize: '42px 42px',
          }}
        />
      </div>

      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.65,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/70 backdrop-blur-2xl"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-6 lg:gap-10">
            {/* Logo */}
            <motion.button
              type="button"
              onClick={() => navigate('/')}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group flex shrink-0 items-center gap-3"
            >
              <motion.span
                whileHover={{ rotate: 8 }}
                transition={{ type: 'spring', stiffness: 350 }}
                className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-violet-500 via-fuchsia-500 to-cyan-400 shadow-lg shadow-violet-500/20"
              >
                <span className="absolute inset-[1px] rounded-[15px] bg-slate-950/30" />
                <span className="relative text-lg font-black text-white">A</span>
              </motion.span>

              <span className="hidden text-left sm:block">
                <span className="block bg-gradient-to-r from-white via-violet-200 to-cyan-200 bg-clip-text text-lg font-black tracking-tight text-transparent">
                  ArtistBook
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Booking Studio
                </span>
              </span>
            </motion.button>

            {/* Desktop navigation */}
            <nav className="hidden items-center rounded-2xl border border-white/10 bg-white/[0.045] p-1.5 shadow-inner shadow-white/[0.03] md:flex">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className="relative"
                >
                  {({ isActive }) => (
                    <motion.div
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.97 }}
                      className={`relative z-10 rounded-xl px-4 py-2 text-sm font-semibold transition-colors duration-300 ${
                        isActive
                          ? 'text-white'
                          : 'text-slate-400 hover:text-slate-100'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="desktop-active-nav"
                          transition={{
                            type: 'spring',
                            stiffness: 380,
                            damping: 30,
                          }}
                          className="absolute inset-0 -z-10 rounded-xl border border-violet-400/25 bg-gradient-to-r from-violet-500/30 to-cyan-500/20 shadow-lg shadow-violet-950/30"
                        />
                      )}

                      {item.label}
                    </motion.div>
                  )}
                </NavLink>
              ))}
            </nav>
          </div>

          {/* User section */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            {user && (
              <motion.div
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 }}
                className="hidden items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.045] px-3 py-2 lg:flex"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 text-sm font-bold text-white shadow-md shadow-violet-500/20">
                  {(user.name || user.email || 'U')
                    .charAt(0)
                    .toUpperCase()}
                </div>

                <div className="max-w-[180px] leading-tight">
                  <p className="truncate text-sm font-semibold text-white">
                    {user.name || user.email}
                  </p>

                  <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-violet-300">
                    {user.role}
                  </p>
                </div>
              </motion.div>
            )}

            <motion.button
              type="button"
              onClick={handleLogout}
              whileHover={{
                scale: 1.03,
                boxShadow: '0 10px 30px rgba(244, 63, 94, 0.15)',
              }}
              whileTap={{ scale: 0.96 }}
              className="group relative overflow-hidden rounded-xl border border-rose-400/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200 transition hover:border-rose-400/40 hover:bg-rose-500/15 sm:px-4 sm:text-sm"
            >
              <span className="absolute inset-0 translate-y-full bg-gradient-to-r from-rose-500/20 to-orange-500/20 transition-transform duration-300 group-hover:translate-y-0" />
              <span className="relative">Log out</span>
            </motion.button>
          </div>
        </div>

        {/* Mobile navigation */}
        <div className="border-t border-white/[0.06] px-4 py-2 md:hidden">
          <nav className="mx-auto grid max-w-md grid-cols-3 rounded-2xl border border-white/10 bg-white/[0.045] p-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className="relative"
              >
                {({ isActive }) => (
                  <motion.div
                    whileTap={{ scale: 0.95 }}
                    className={`relative z-10 flex justify-center rounded-xl px-2 py-2 text-xs font-semibold transition-colors ${
                      isActive ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="mobile-active-nav"
                        transition={{
                          type: 'spring',
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 -z-10 rounded-xl border border-violet-400/20 bg-gradient-to-r from-violet-500/30 to-cyan-500/20"
                      />
                    )}

                    {item.label}
                  </motion.div>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      </motion.header>

      {/* Main page content */}
      <main className="relative z-10 mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{
              duration: 0.42,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}