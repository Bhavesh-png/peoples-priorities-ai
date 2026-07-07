import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home, MessageSquarePlus, Map, BarChart3, TrendingUp,
  Eye, Bot, Menu, X, Sun, Moon, Bell, LogOut, User,
  Settings, Shield, ChevronDown,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { logout } from '@/firebase/auth';
import { cn } from '@/utils';

const NAV_LINKS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/submit', label: 'Submit', icon: MessageSquarePlus },
  { path: '/heatmap', label: 'Heatmap', icon: Map },
  { path: '/dashboard', label: 'Dashboard', icon: BarChart3 },
  { path: '/priorities', label: 'Priorities', icon: TrendingUp },
  { path: '/transparency', label: 'Transparency', icon: Eye },
  { path: '/chat', label: 'AI Chat', icon: Bot },
];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user, role } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  // Close dropdowns on route change
  useEffect(() => {
    setMobileOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          scrolled
            ? 'bg-[var(--bg-glass)] backdrop-blur-2xl border-b border-[var(--border)] shadow-lg'
            : 'bg-transparent'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 lg:px-4 xl:px-8">
          <div className="flex items-center justify-between h-16 gap-2">

            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform duration-200">
                  <span className="text-white font-bold text-lg" style={{ fontFamily: 'var(--font-display)' }}>P</span>
                </div>
                <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-green-400 border-2 border-[var(--bg)] animate-pulse" />
              </div>
              <div className="hidden xl:block">
                <span className="font-bold text-sm gradient-text" style={{ fontFamily: 'var(--font-display)' }}>
                  People's Priorities
                </span>
                <div className="text-[10px] text-[var(--text-muted)] -mt-0.5 leading-none">AI Platform</div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 flex-1 justify-center">
              {NAV_LINKS.map(({ path, label, icon: Icon }) => {
                const active = location.pathname === path;
                return (
                  <Link
                    key={path}
                    to={path}
                    className={cn(
                      'relative flex items-center gap-1 xl:gap-1.5 px-2 xl:px-3 py-1.5 rounded-lg text-[13px] xl:text-sm font-medium transition-all duration-200',
                      active
                        ? 'text-white'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]'
                    )}
                  >
                    {active && (
                      <motion.div
                        layoutId="nav-active"
                        className="absolute inset-0 gradient-bg rounded-lg"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    <Icon size={14} className="relative z-10" />
                    <span className="relative z-10">{label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Right Controls */}
            <div className="flex items-center gap-1 xl:gap-2">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="btn-ghost w-9 h-9 rounded-lg flex items-center justify-center"
                aria-label="Toggle theme"
              >
                <AnimatePresence mode="wait">
                  {theme === 'dark' ? (
                    <motion.div key="sun" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <Sun size={16} />
                    </motion.div>
                  ) : (
                    <motion.div key="moon" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }}>
                      <Moon size={16} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>

              {isAuthenticated ? (
                <>
                  {/* Notifications */}
                  <button className="btn-ghost w-9 h-9 rounded-lg flex items-center justify-center relative" aria-label="Notifications">
                    <Bell size={16} />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
                  </button>

                  {/* Profile Dropdown */}
                  <div className="relative">
                    <button
                      onClick={() => setProfileOpen(!profileOpen)}
                      className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-[var(--bg-elevated)] transition-colors"
                    >
                      <div className="w-7 h-7 rounded-full gradient-bg flex items-center justify-center text-white text-xs font-bold">
                        {user?.displayName?.[0]?.toUpperCase() ?? 'U'}
                      </div>
                      <ChevronDown size={12} className={cn('text-[var(--text-muted)] transition-transform', profileOpen && 'rotate-180')} />
                    </button>

                    <AnimatePresence>
                      {profileOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 mt-2 w-56 glass-card-elevated p-2 z-50"
                        >
                          <div className="px-3 py-2 border-b border-[var(--border)] mb-1">
                            <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                              {user?.displayName ?? 'User'}
                            </p>
                            <p className="text-xs text-[var(--text-muted)] truncate">{user?.email}</p>
                            <span className="badge badge-primary mt-1">{role}</span>
                          </div>
                          <Link to="/profile" className="btn-ghost w-full justify-start px-3 py-2 rounded-lg">
                            <User size={14} /> Profile
                          </Link>
                          {(role === 'admin' || role === 'moderator') && (
                            <Link to="/admin" className="btn-ghost w-full justify-start px-3 py-2 rounded-lg">
                              <Shield size={14} /> Admin Panel
                            </Link>
                          )}
                          <Link to="/settings" className="btn-ghost w-full justify-start px-3 py-2 rounded-lg">
                            <Settings size={14} /> Settings
                          </Link>
                          <button
                            onClick={handleLogout}
                            className="btn-ghost w-full justify-start px-3 py-2 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10"
                          >
                            <LogOut size={14} /> Sign Out
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <div className="hidden sm:flex items-center gap-1.5 xl:gap-2">
                  <Link to="/login" className="btn-secondary text-xs px-2.5 xl:px-3 py-1.5">Sign In</Link>
                  <Link to="/register" className="btn-primary text-xs px-2.5 xl:px-3 py-1.5">Get Started</Link>
                </div>
              )}

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden btn-ghost w-9 h-9 rounded-lg flex items-center justify-center"
                aria-label="Toggle menu"
              >
                <AnimatePresence mode="wait">
                  {mobileOpen ? (
                    <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
                      <X size={18} />
                    </motion.div>
                  ) : (
                    <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
                      <Menu size={18} />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="lg:hidden bg-[var(--bg-glass)] backdrop-blur-2xl border-t border-[var(--border)]"
            >
              <div className="px-4 py-3 space-y-1">
                {NAV_LINKS.map(({ path, label, icon: Icon }) => (
                  <Link
                    key={path}
                    to={path}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                      location.pathname === path
                        ? 'gradient-bg text-white'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
                    )}
                  >
                    <Icon size={16} />
                    {label}
                  </Link>
                ))}
                {!isAuthenticated && (
                  <div className="flex gap-2 pt-2 border-t border-[var(--border)]">
                    <Link to="/login" className="btn-secondary flex-1 justify-center text-xs">Sign In</Link>
                    <Link to="/register" className="btn-primary flex-1 justify-center text-xs">Get Started</Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Overlay to close dropdowns */}
      {profileOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
      )}
    </>
  );
}
