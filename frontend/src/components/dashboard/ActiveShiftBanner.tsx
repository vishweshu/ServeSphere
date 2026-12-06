import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { Button } from '@/components/Button';

interface ActiveShiftBannerProps {
  activeShift: any;
  onCheckout: (activityId: string) => void;
  isCheckingOut: boolean;
}

export const ActiveShiftBanner: React.FC<ActiveShiftBannerProps> = ({
  activeShift,
  onCheckout,
  isCheckingOut
}) => {
  const [elapsedSecs, setElapsedSecs] = useState(0);

  useEffect(() => {
    let interval: any = null;
    if (activeShift?.status === 'CHECKED_IN' && activeShift.checkInTime) {
      const startTime = new Date(activeShift.checkInTime).getTime();
      const update = () => {
        setElapsedSecs(Math.max(0, Math.floor((Date.now() - startTime) / 1000)));
      };
      update();
      interval = setInterval(update, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [activeShift?.status, activeShift?.checkInTime]);

  if (!activeShift?.activity) return null;

  const hours = Math.floor(elapsedSecs / 3600);
  const mins = Math.floor((elapsedSecs % 3600) / 60);
  const secs = elapsedSecs % 60;
  const timerStr = `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  const elapsedHours = Math.max(0.1, elapsedSecs / 3600).toFixed(1);

  return (
    <div className="mb-8 p-5 glass-card rounded-3xl border-2 border-emerald-500/50 shadow-xl bg-gradient-to-r from-emerald-500/10 via-teal-500/5 to-transparent relative overflow-hidden animate-in fade-in">
      <div className="flex flex-col md:flex-row items-center justify-between gap-5">
        <div className="space-y-1 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping inline-block" />
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
              Live Shift in Progress
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-medium">
              {activeShift.activity.category || 'Volunteer'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight">
            {activeShift.activity.title}
          </h2>
          <p className="text-xs text-muted-foreground flex items-center justify-center md:justify-start gap-3">
            <span>Checked in: {activeShift.checkInTime ? format(new Date(activeShift.checkInTime), 'hh:mm a') : 'Active'}</span>
            {activeShift.activity.location && <span>• {activeShift.activity.location}</span>}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="text-center px-4 py-2 rounded-2xl glass-panel border border-emerald-500/30">
            <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-300 block">
              Active Duration
            </span>
            <div className="font-mono text-2xl font-black text-emerald-700 dark:text-emerald-400">
              {timerStr}
            </div>
            <span className="text-[10px] text-muted-foreground">
              ~{elapsedHours} hrs elapsed
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Button
              onClick={() => onCheckout(activeShift.activityId)}
              disabled={isCheckingOut}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs h-11 px-5 rounded-xl shadow-md"
            >
              <Clock className="w-4 h-4 mr-1.5" />
              {isCheckingOut ? 'Logging Out...' : 'Complete Shift & Check Out'}
            </Button>
            <Link to={`/activities/${activeShift.activityId}`}>
              <Button variant="outline" size="sm" className="h-11 text-xs glass-panel">
                Details
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActiveShiftBanner;
