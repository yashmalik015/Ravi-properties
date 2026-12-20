import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, LogOut, LayoutDashboard, PlusCircle, Heart, Shield } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../../contexts/AuthContext';
import { roleHomePath } from '../../utils/format';

export const Navbar = () => {
  const { user, logout, wishlistIds } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/buy', label: 'Buy' },
    { to: '/rent', label: 'Rent' },
    { to: '/agents', label: 'Advisors' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-brand-900 font-semibold' : 'text-stone-muted hover:text-brand-900'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-stone-line bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" onClick={() => setMobileOpen(false)}>
          <Logo />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navLinks.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <>
              {(user.role === 'owner' || user.role === 'agent' || user.role === 'admin') && (
                <Link
                  to={user.role === 'admin' ? '/admin?tab=properties' : '/owner?tab=add'}
                  className="btn-outline !py-2 !px-3.5 !text-xs"
                >
                  <PlusCircle className="h-4 w-4 text-gold-600" /> Post Property
                </Link>
              )}
              <Link
                to="/dashboard?tab=wishlist"
                className="relative rounded-lg border border-stone-line p-2 text-stone-muted transition hover:border-brand-900 hover:text-brand-900"
                title="Wishlist"
              >
                <Heart className="h-4 w-4" />
                {wishlistIds.length > 0 && (
                  <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-gold-500 px-1 text-[10px] font-bold text-brand-950">
                    {wishlistIds.length}
                  </span>
                )}
              </Link>
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((o) => !o)}
                  className="flex items-center gap-2 rounded-lg border border-stone-line bg-ivory px-3 py-1.5 text-sm font-medium text-stone-ink transition hover:border-brand-900"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-900 text-xs font-bold text-gold-400">
                    {user.name?.[0]?.toUpperCase() || 'U'}
                  </span>
                  <span className="max-w-[120px] truncate">{user.name}</span>
                  <ChevronDown className="h-4 w-4 text-stone-muted" />
                </button>
                {menuOpen && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-xl border border-stone-line bg-white py-2 shadow-elevated"
                    onMouseLeave={() => setMenuOpen(false)}
                  >
                    <div className="border-b border-stone-line px-4 pb-2 pt-1">
                      <p className="truncate text-sm font-semibold text-stone-ink">{user.name}</p>
                      <p className="text-xs capitalize text-gold-700">{user.role}</p>
                    </div>
                    <Link
                      to={roleHomePath(user.role)}
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-stone-ink hover:bg-brand-50"
                    >
                      {user.role === 'admin' ? <Shield className="h-4 w-4" /> : <LayoutDashboard className="h-4 w-4" />}
                      My Dashboard
                    </Link>
                    {user.role !== 'admin' && (
                      <Link
                        to="/dashboard"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-stone-ink hover:bg-brand-50"
                      >
                        <Heart className="h-4 w-4" /> Saved & Inquiries
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-red-700 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-semibold text-stone-ink hover:text-brand-900">
                Sign In
              </Link>
              <Link to="/register" className="btn-primary !py-2 !px-4">
                List / Join Free
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg border border-stone-line p-2 text-stone-ink lg:hidden"
          onClick={() => setMobileOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-stone-line bg-white px-4 pb-5 pt-3 lg:hidden">
          <div className="flex flex-col gap-1">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-stone-ink hover:bg-brand-50"
              >
                {l.label}
              </NavLink>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-stone-line pt-4">
            {user ? (
              <>
                <Link
                  to={roleHomePath(user.role)}
                  onClick={() => setMobileOpen(false)}
                  className="btn-primary w-full"
                >
                  Open Dashboard ({user.role})
                </Link>
                <button onClick={handleLogout} className="btn-outline w-full">
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="btn-outline w-full">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="btn-primary w-full">
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
