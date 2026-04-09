import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { useNotifications } from '../../hooks/useNotifications';
import { useUIStore } from '../../store/uiStore';
import { cn } from '../../utils/cn';

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/explore', label: 'Explore' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/events', label: 'Events' },
  { to: '/studio', label: 'Studio' },
];

const authLinks = [
  { to: '/projects', label: 'Projects' },
];

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { unreadCount } = useNotifications(user?._id);
  const { isMobileMenuOpen, toggleMobileMenu, closeMobileMenu } = useUIStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    closeMobileMenu();
    navigate('/');
  };

  const allLinks = isAuthenticated ? [...publicLinks, ...authLinks] : publicLinks;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-bg/90 backdrop-blur-md border-b border-border rounded-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="font-display text-xl font-bold tracking-tight text-white" onClick={closeMobileMenu}>
            COS<span className="text-white/40">WAVE</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1">
            {allLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-3 py-2 text-sm text-white/50 hover:text-white transition-colors duration-300"
              >
                {link.label}
              </Link>
            ))}
            <Link to="/search" className="px-3 py-2 text-white/50 hover:text-white transition-colors duration-300">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" /><path d="M21 21l-4.35-4.35" />
              </svg>
            </Link>
          </div>

          {/* Desktop Auth */}
          <div className="hidden lg:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link to="/notifications" className="relative p-2 text-white/50 hover:text-white transition-colors duration-300">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
                  </svg>
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-white text-black text-[10px] font-mono w-4 h-4 flex items-center justify-center rounded-full">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                {user?.role === 'admin' && (
                  <Link to="/admin" className="text-sm text-white/50 hover:text-white transition-colors duration-300">
                    Admin
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="text-sm text-white/50 hover:text-white transition-colors duration-300 cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-white/50 hover:text-white transition-colors duration-300">Login</Link>
                <Link to="/register" className="bg-white text-black px-4 py-2 text-sm font-display font-semibold hover:bg-transparent hover:text-white border border-white rounded-lg transition-all duration-300">
                  Register
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button onClick={toggleMobileMenu} className="lg:hidden p-2 text-white cursor-pointer">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {isMobileMenuOpen ? (
                <path d="M18 6L6 18M6 6l12 12" />
              ) : (
                <path d="M3 12h18M3 6h18M3 18h18" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={cn(
        'lg:hidden border-t border-border bg-bg overflow-hidden transition-all duration-300',
        isMobileMenuOpen ? 'max-h-screen' : 'max-h-0'
      )}>
        <div className="px-4 py-4 space-y-1">
          {allLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="block px-3 py-3 text-white/50 hover:text-white transition-colors duration-300 border-b border-white/[0.06]"
              onClick={closeMobileMenu}
            >
              {link.label}
            </Link>
          ))}
          <Link to="/search" className="block px-3 py-3 text-white/50 hover:text-white transition-colors duration-300 border-b border-white/[0.06]" onClick={closeMobileMenu}>
            Search
          </Link>
          {isAuthenticated ? (
            <>
              <Link to="/notifications" className="block px-3 py-3 text-white/50 hover:text-white transition-colors duration-300 border-b border-white/[0.06]" onClick={closeMobileMenu}>
                Notifications {unreadCount > 0 && `(${unreadCount})`}
              </Link>
              {user?.role === 'admin' && (
                <Link to="/admin" className="block px-3 py-3 text-white/50 hover:text-white transition-colors duration-300 border-b border-white/[0.06]" onClick={closeMobileMenu}>
                  Admin
                </Link>
              )}
              <button onClick={handleLogout} className="block w-full text-left px-3 py-3 text-white/50 hover:text-white transition-colors duration-300 cursor-pointer">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="block px-3 py-3 text-white/50 hover:text-white transition-colors duration-300 border-b border-white/[0.06]" onClick={closeMobileMenu}>Login</Link>
              <Link to="/register" className="block px-3 py-3 text-white font-display font-semibold" onClick={closeMobileMenu}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
