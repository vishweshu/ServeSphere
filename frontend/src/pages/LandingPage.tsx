/**
 * ============================================================================
 * Source File: frontend/src/pages/LandingPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Public marketing landing page showcasing mission, stats, and impact.
 * ============================================================================
 */

import { Link } from 'react-router-dom';
import { Button } from '@/components/Button';
import { ArrowRight, Users, Calendar, Award, Heart } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="flex-1 py-20 md:py-28 px-4 flex flex-col items-center justify-center text-center">
        <div className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 mb-6 backdrop-blur-md">
          <Heart className="h-3.5 w-3.5 mr-1.5 text-emerald-600 fill-emerald-600/30" />
          Join the Movement
        </div>
        <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl mb-6 leading-[1.15] text-foreground">
          Turn Your Time Into <span className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-500 bg-clip-text text-transparent">Meaningful Impact</span>.
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mb-10 leading-relaxed">
          Discover community-service opportunities, contribute your skills, track your verified impact, and earn accredited digital credentials.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <Link to="/activities">
            <Button size="lg" className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 px-8 h-12 text-base rounded-xl font-bold">
              Explore Opportunities
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link to="/register">
            <Button size="lg" variant="outline" className="w-full sm:w-auto clay-card border-slate-200/80 dark:border-slate-800 px-8 h-12 text-base rounded-xl font-semibold">
              Become a Volunteer
            </Button>
          </Link>
        </div>
      </section>

      {/* Stats Section with Clay Card Container */}
      <section className="px-4 py-8">
        <div className="container mx-auto max-w-6xl">
          <div className="clay-card p-8 md:p-10 shadow-sm border-slate-200/80 dark:border-slate-800">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-border/40">
              <div className="space-y-1.5 pt-4 md:pt-0">
                <Users className="h-7 w-7 mx-auto text-emerald-600" />
                <h3 className="text-3xl md:text-4xl font-extrabold text-foreground">2,500+</h3>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Volunteers</p>
              </div>
              <div className="space-y-1.5 pt-4 md:pt-0">
                <Calendar className="h-7 w-7 mx-auto text-emerald-600" />
                <h3 className="text-3xl md:text-4xl font-extrabold text-foreground">150+</h3>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Community Activities</p>
              </div>
              <div className="space-y-1.5 pt-4 md:pt-0">
                <Award className="h-7 w-7 mx-auto text-amber-500" />
                <h3 className="text-3xl md:text-4xl font-extrabold text-foreground">12k+</h3>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Service Hours</p>
              </div>
              <div className="space-y-1.5 pt-4 md:pt-0">
                <Heart className="h-7 w-7 mx-auto text-rose-500" />
                <h3 className="text-3xl md:text-4xl font-extrabold text-foreground">50+</h3>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Chapters & Hubs</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-4">
        <div className="container mx-auto max-w-6xl">
          <div className="text-center mb-16 space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Streamlined Process</span>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-foreground">How ServeSphere Works</h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">Four simple steps to start making a verified difference.</p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="clay-card p-6 space-y-3">
              <div className="h-11 w-11 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-extrabold text-lg">1</div>
              <h3 className="font-bold text-base text-foreground">Discover</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">Find public initiatives and exclusive chapter events matching your schedule.</p>
            </div>
            <div className="clay-card p-6 space-y-3">
              <div className="h-11 w-11 rounded-xl bg-teal-500/15 text-teal-700 dark:text-teal-300 flex items-center justify-center font-extrabold text-lg">2</div>
              <h3 className="font-bold text-base text-foreground">Register</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">One-click registration for public activities or unlock chapter events with private keys.</p>
            </div>
            <div className="clay-card p-6 space-y-3">
              <div className="h-11 w-11 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 flex items-center justify-center font-extrabold text-lg">3</div>
              <h3 className="font-bold text-base text-foreground">Check-In</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">Check in instantly via event passcodes or admin desk with live timer tracking.</p>
            </div>
            <div className="clay-card p-6 space-y-3">
              <div className="h-11 w-11 rounded-xl bg-violet-500/15 text-violet-700 dark:text-violet-300 flex items-center justify-center font-extrabold text-lg">4</div>
              <h3 className="font-bold text-base text-foreground">Verify & Accredited</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">Claim verifiable credentials with QR codes and tamper-evident digital certificates.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Modern Claymorphic Call to Action Card */}
      <section className="py-12 px-4">
        <div className="container mx-auto max-w-5xl">
          <div className="relative overflow-hidden rounded-3xl p-10 md:p-14 text-center bg-gradient-to-br from-emerald-600 via-teal-700 to-emerald-800 text-white shadow-2xl shadow-emerald-700/25 border border-white/20">
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight">Ready to Make a Difference?</h2>
              <p className="text-emerald-100 text-sm md:text-base leading-relaxed">
                Join our nationwide network of verified volunteers, earn recognized credentials, and uplift communities.
              </p>
              <div className="pt-2 flex flex-wrap justify-center gap-4">
                <Link to="/register">
                  <Button size="lg" className="bg-white text-emerald-900 hover:bg-emerald-50 font-bold px-8 h-12 rounded-xl shadow-lg">
                    Join ServeSphere Today
                  </Button>
                </Link>
                <Link to="/activities">
                  <button className="h-12 px-8 rounded-xl font-semibold border border-white/40 text-white bg-emerald-950/30 hover:bg-emerald-950/50 transition-colors shadow-sm inline-flex items-center justify-center text-sm">
                    Browse All Activities
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
