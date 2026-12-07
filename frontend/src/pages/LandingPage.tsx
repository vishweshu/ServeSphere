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
import { ArrowRight, Heart } from 'lucide-react';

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
    </div>
  );
}
