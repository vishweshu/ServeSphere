import React from 'react';
import { Calendar, Clock, Award, Users } from 'lucide-react';

interface DashboardStatsProps {
  registrationsCount: number;
  totalHours: number;
  certsCount: number;
  groupsCount: number;
}

export const DashboardStats: React.FC<DashboardStatsProps> = ({
  registrationsCount,
  totalHours,
  certsCount,
  groupsCount
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      <div className="clay-card p-5 space-y-2">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-semibold uppercase tracking-wider">Activities Joined</span>
          <Calendar className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="text-3xl font-extrabold text-foreground">{registrationsCount}</div>
        <p className="text-xs text-muted-foreground">Active registrations</p>
      </div>

      <div className="clay-card p-5 space-y-2">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-semibold uppercase tracking-wider">Verified Hours</span>
          <Clock className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400">
          {totalHours > 0 ? `${totalHours.toFixed(1)} hrs` : '0.0 hrs'}
        </div>
        <p className="text-xs text-muted-foreground">Certified service record</p>
      </div>

      <div className="clay-card p-5 space-y-2">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-semibold uppercase tracking-wider">Certificates Earned</span>
          <Award className="h-4 w-4 text-amber-500" />
        </div>
        <div className="text-3xl font-extrabold text-foreground">{certsCount}</div>
        <p className="text-xs text-muted-foreground">Official credentials</p>
      </div>

      <div className="clay-card p-5 space-y-2">
        <div className="flex items-center justify-between text-muted-foreground">
          <span className="text-xs font-semibold uppercase tracking-wider">Communities Joined</span>
          <Users className="h-4 w-4 text-primary" />
        </div>
        <div className="text-3xl font-extrabold text-foreground">{groupsCount}</div>
        <p className="text-xs text-muted-foreground">Active communities & hubs</p>
      </div>
    </div>
  );
};

export default DashboardStats;
