/**
 * ============================================================================
 * Source File: frontend/src/layouts/MainLayout.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Primary shell layout containing global navigation, role-based links, 
 *              and footer.
 * ============================================================================
 */

import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { HeartHandshake, LogOut, Award, ShieldCheck, User, Users } from 'lucide-react';
import { Button } from '@/components/Button';
import ThemeToggle from '@/components/ThemeToggle';

export default function MainLayout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <div className="min-h-screen flex flex-col relative bg-[#f8fafc] dark:bg-[#090d16]">
      <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md shadow-2xs">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center space-x-2">
            <HeartHandshake className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl tracking-tight text-foreground">ServeSphere</span>
          </Link>
          
          <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
            {/* Explore Activities — visible to everyone EXCEPT logged-in admins */}
            {!isAdmin && (
              <Link to="/activities" className="transition-colors hover:text-primary">
                Explore Activities
              </Link>
            )}

            {/* Communities — visible to everyone */}
            <Link to="/communities" className="transition-colors hover:text-primary flex items-center gap-1">
              <Users className="w-4 h-4 text-emerald-600" />
              <span>Communities</span>
            </Link>
            
            {/* Volunteer-only links */}
            {user && !isAdmin && (
              <>
                <Link to="/my-certificates" className="transition-colors hover:text-primary flex items-center gap-1">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span>My Certificates</span>
                </Link>
                <Link to="/profile" className="transition-colors hover:text-primary flex items-center gap-1">
                  <User className="w-4 h-4 text-emerald-600" />
                  <span>Profile</span>
                </Link>
              </>
            )}

            {/* Admin-only navigation links */}
            {isAdmin && (
              <>
                <Link to="/admin/activities" className="transition-colors hover:text-primary">
                  Activities
                </Link>
                <Link to="/admin/registrations" className="transition-colors hover:text-primary">
                  Registrations
                </Link>
                <Link to="/admin/certificates" className="transition-colors hover:text-primary flex items-center gap-1">
                  <Award className="w-4 h-4 text-emerald-600" />
                  <span>Certificates</span>
                </Link>
                <Link to="/admin/profile" className="transition-colors hover:text-primary flex items-center gap-1">
                  <User className="w-4 h-4 text-violet-600" />
                  <span>Profile</span>
                </Link>
              </>
            )}

            <Link to="/verify" className="transition-colors hover:text-primary flex items-center gap-1 text-muted-foreground hover:text-foreground">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Verify Credential</span>
            </Link>
          </nav>

          <div className="flex items-center space-x-3">
            {user ? (
              <>
                <Link to={isAdmin ? '/admin' : '/dashboard'}>
                  <Button variant="ghost" size="sm" className="font-semibold text-xs">
                    Dashboard
                  </Button>
                </Link>
                <Button variant="outline" size="sm" onClick={handleLogout} className="text-xs">
                  <LogOut className="h-3.5 w-3.5 mr-1.5" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm" className="text-xs">Login</Button>
                </Link>
                <Link to="/admin/login">
                  <Button variant="ghost" size="sm" className="text-xs text-violet-600 hover:text-violet-700">
                    <ShieldCheck className="h-3.5 w-3.5 mr-1" />
                    Admin
                  </Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white">
                    Join as Volunteer
                  </Button>
                </Link>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200/80 dark:border-slate-800 py-6 md:py-8 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md mt-auto">
        <div className="container mx-auto px-4 flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row">
          <p className="text-center text-xs leading-loose text-muted-foreground md:text-left">
            ServeSphere Platform — Community Engagement, Verified Hours & Digital Accreditation.
          </p>
          <div className="flex items-center space-x-6 text-xs text-muted-foreground">
            <Link to="/verify" className="hover:text-primary font-medium flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Verify Any Certificate
            </Link>
            <Link to="/activities" className="hover:underline">Activities</Link>
            <Link to="/dashboard" className="hover:underline">Volunteer Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

