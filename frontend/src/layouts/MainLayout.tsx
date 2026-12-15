/**
 * ============================================================================
 * Source File: frontend/src/layouts/MainLayout.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Primary shell layout containing responsive navigation, role-based
 *              links, mobile drawer menu, and footer.
 * ============================================================================
 */

import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { HeartHandshake, LogOut, Award, ShieldCheck, User, Users, Menu, X } from 'lucide-react';
import { Button } from '@/components/Button';
import ThemeToggle from '@/components/ThemeToggle';

export default function MainLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const isAdmin = user?.role === 'ADMIN';
  const dashboardPath = isAdmin ? '/admin' : '/dashboard';
  const profilePath = isAdmin ? '/admin/profile' : '/profile';
  const isNavActive = (to: string) => pathname === to || pathname.startsWith(`${to}/`);

  const navItems = [
    ...(!isAdmin ? [{ to: '/activities', label: 'Explore Activities' }] : []),
    { to: '/communities', label: 'Communities', icon: Users, iconClass: 'text-emerald-600' },
    ...(user && !isAdmin
      ? [
          { to: '/my-certificates', label: 'My Certificates', icon: Award, iconClass: 'text-emerald-600' },
          { to: '/profile', label: 'Profile', icon: User, iconClass: 'text-emerald-600' }
        ]
      : []),
    ...(isAdmin
      ? [
          { to: '/admin/activities', label: 'Activities' },
          { to: '/admin/registrations', label: 'Registrations' },
          { to: '/admin/certificates', label: 'Certificates', icon: Award, iconClass: 'text-emerald-600' },
          { to: '/admin/profile', label: 'Profile', icon: User, iconClass: 'text-violet-600' }
        ]
      : []),
    { to: '/verify', label: 'Verify Credential', icon: ShieldCheck, iconClass: 'text-emerald-600' }
  ];

  return (
    <div className="min-h-[100dvh] flex flex-col relative">
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/70 dark:border-slate-800/80 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl shadow-2xs">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-2">
          <Link to="/" className="flex items-center space-x-2 shrink-0">
            <HeartHandshake className="h-6 w-6 text-primary" />
            <span className="font-bold text-lg sm:text-xl tracking-tight text-foreground">ServeSphere</span>
          </Link>

          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2 text-sm font-medium">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isNavActive(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3 py-1.5 rounded-full transition-all flex items-center gap-1.5 whitespace-nowrap ${
                    active
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold ring-1 ring-emerald-500/30 shadow-2xs'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60'
                  }`}
                >
                  {Icon && <Icon className={`w-4 h-4 ${item.iconClass || ''}`} />}
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            {user ? (
              <>
                <Link
                  to={profilePath}
                  className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-xs text-foreground hover:border-emerald-500/40 transition-colors"
                  title={`Signed in as ${user.name} (${user.role})`}
                >
                  <span className={`w-2 h-2 rounded-full ${isAdmin ? 'bg-violet-500' : 'bg-emerald-500'}`} />
                  <span className="font-semibold max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
                  <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {isAdmin ? 'Admin' : 'Volunteer'}
                  </span>
                </Link>
                <Link to={dashboardPath}>
                  <Button
                    variant={pathname === dashboardPath ? 'default' : 'ghost'}
                    size="sm"
                    className={`font-semibold text-xs px-2.5 sm:px-3 ${
                      pathname === dashboardPath
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xs'
                        : ''
                    }`}
                  >
                    Dashboard
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout} className="hidden sm:inline-flex text-xs">
                  <LogOut className="h-3.5 w-3.5 mr-1.5" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="text-xs px-2.5 sm:px-3">Login</Button>
                </Link>
                <Link to="/admin/login" className="hidden sm:inline-block">
                  <Button variant="ghost" size="sm" className="text-xs text-violet-600 hover:text-violet-700">
                    <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                    Admin
                  </Button>
                </Link>
                <Link to="/register" className="hidden sm:inline-block">
                  <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white">
                    Join as Volunteer
                  </Button>
                </Link>
              </>
            )}

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 text-foreground"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl px-4 py-4 space-y-3 shadow-lg">
            <nav className="flex flex-col space-y-1">
              {user && (
                <Link
                  to={dashboardPath}
                  aria-current={pathname === dashboardPath ? 'page' : undefined}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm transition-colors ${
                    pathname === dashboardPath
                      ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold'
                      : 'text-foreground hover:bg-muted/70 font-medium'
                  }`}
                >
                  <span>Dashboard</span>
                  <span className="text-[11px] text-muted-foreground">{user.name.split(' ')[0]} ({isAdmin ? 'Admin' : 'Volunteer'})</span>
                </Link>
              )}
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                      active
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold'
                        : 'text-foreground hover:bg-muted/70 font-medium'
                    }`}
                  >
                    {Icon && <Icon className={`w-4 h-4 ${item.iconClass || ''}`} />}
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex flex-col gap-2">
              {user ? (
                <Button variant="outline" size="sm" onClick={handleLogout} className="w-full justify-center text-xs h-10">
                  <LogOut className="h-3.5 w-3.5 mr-1.5" />
                  Logout
                </Button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/admin/login" className="w-full">
                    <Button variant="outline" size="sm" className="w-full text-xs h-10 text-violet-600 dark:text-violet-400">
                      <ShieldCheck className="h-3.5 w-3.5 mr-1" /> Admin
                    </Button>
                  </Link>
                  <Link to="/register" className="w-full">
                    <Button size="sm" className="w-full text-xs h-10 bg-emerald-600 hover:bg-emerald-700 text-white">
                      Join Volunteer
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/70 dark:border-slate-800/80 py-6 md:py-8 bg-white/60 dark:bg-slate-900/60 backdrop-blur-lg mt-auto">
        <div className="container mx-auto px-4 flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row">
          <p className="text-center text-xs leading-loose text-muted-foreground md:text-left">
            ServeSphere Platform — Community Engagement, Verified Hours & Digital Accreditation.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
            <Link to="/verify" className="hover:text-primary font-medium flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Verify Any Certificate
            </Link>
            <Link to="/activities" className="hover:underline">Activities</Link>
            <Link to="/communities" className="hover:underline">Communities</Link>
            <Link to="/dashboard" className="hover:underline">Volunteer Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
