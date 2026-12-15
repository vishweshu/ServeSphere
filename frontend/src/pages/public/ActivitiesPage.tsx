/**
 * ============================================================================
 * Source File: frontend/src/pages/public/ActivitiesPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Public volunteer opportunities directory, group filter tags,
 *              and search listing.
 * ============================================================================
 */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/utils/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/Card';
import { Button } from '@/components/Button';
import { MapPin, Calendar, Clock, Users, ArrowRight, Lock, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';

export default function ActivitiesPage() {
  const { user } = useAuthStore();
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PUBLISHED' | 'COMPLETED' | 'JOINED'>('ALL');
  const { data: activities, isLoading, error } = useQuery({
    queryKey: ['activities', user?.id],
    queryFn: async () => (await api.get('/activities')).data
  });

  const isJoinedActivity = (a: any) =>
    Boolean(a.myRegistrationStatus && a.myRegistrationStatus !== 'REJECTED') ||
    a.myParticipationStatus === 'CHECKED_IN' ||
    a.myParticipationStatus === 'COMPLETED';

  const filteredActivities = (activities || []).filter((a: any) => {
    if (statusFilter === 'JOINED') return isJoinedActivity(a);
    return statusFilter === 'ALL' ? true : a.status === statusFilter;
  });

  return (
    <div className="container mx-auto px-4 py-10 max-w-7xl">
      {/* Header */}
      <div className="mb-10 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-3">
          <Calendar className="w-3.5 h-3.5" /> ServeSphere Opportunities
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3 text-foreground">
          Explore Volunteer Opportunities
        </h1>
        <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto">
          Find public missions and exclusive community activities that match your skills, passion, and availability.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link to="/communities">
            <Button variant="outline" size="sm" className="text-xs border-emerald-500/40 text-emerald-700 dark:text-emerald-300">
              <Users className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> Browse Volunteer Communities & Chapters <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          {([
            { id: 'ALL', label: `All (${activities?.length || 0})` },
            ...(user && user.role !== 'ADMIN'
              ? [{ id: 'JOINED' as const, label: `My Joined (${(activities || []).filter(isJoinedActivity).length})` }]
              : []),
            { id: 'PUBLISHED', label: `Open / Published (${(activities || []).filter((a: any) => a.status === 'PUBLISHED').length})` },
            { id: 'COMPLETED', label: `Completed (${(activities || []).filter((a: any) => a.status === 'COMPLETED').length})` }
          ] satisfies Array<{ id: 'ALL' | 'PUBLISHED' | 'COMPLETED' | 'JOINED'; label: string }>).map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                statusFilter === tab.id
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                  : 'bg-background/80 text-muted-foreground border-border hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-44 bg-muted rounded-t-xl" />
              <CardContent className="p-6 space-y-4">
                <div className="h-4 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/2" />
                <div className="space-y-2 pt-4">
                  <div className="h-4 bg-muted rounded w-full" />
                  <div className="h-4 bg-muted rounded w-5/6" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : error ? (
        <div className="text-center text-destructive py-20">Error loading activities. Please try again.</div>
      ) : filteredActivities.length === 0 ? (
        <div className="text-center text-muted-foreground py-20">No activities found for this filter.</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredActivities.map((activity: any) => {
            const isEventCompleted = activity.status === 'COMPLETED';
            const isCheckedIn = activity.myParticipationStatus === 'CHECKED_IN';
            const isMyShiftDone = activity.myParticipationStatus === 'COMPLETED';
            const myRegStatus = activity.myRegistrationStatus;
            const isJoined = myRegStatus === 'APPROVED' || myRegStatus === 'COMPLETED';
            return (
            <Card key={activity.id} className="flex flex-col overflow-hidden clay-card hover:shadow-xl transition-all group">
              <div className="h-40 bg-gradient-to-b from-emerald-500/10 to-transparent border-b border-border/30 relative p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-2">
                  <span className="bg-background/90 backdrop-blur text-xs font-semibold px-2.5 py-1 rounded-full shadow-sm text-foreground">
                    {activity.category}
                  </span>
                  {activity.group ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 px-2.5 py-0.5 rounded-full border border-emerald-500/30 backdrop-blur shadow-sm">
                      <Users className="w-3 h-3 text-emerald-600" /> {activity.group.name}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold bg-background/80 text-muted-foreground px-2 py-0.5 rounded-full backdrop-blur">
                      Public Event
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground font-medium">
                  {isEventCompleted ? (
                    <>
                      <span className="flex items-center gap-1 text-emerald-800 dark:text-emerald-300 font-bold bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed
                      </span>
                      {(isMyShiftDone || isJoined) && (
                        <span className="flex items-center gap-1 text-primary font-bold bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" /> {isMyShiftDone ? 'You Participated' : 'Joined'}
                        </span>
                      )}
                    </>
                  ) : isCheckedIn ? (
                    <span className="flex items-center gap-1 text-white font-bold bg-emerald-600 px-2.5 py-0.5 rounded-full shadow-xs animate-pulse">
                      <Clock className="w-3 h-3" /> Checked In (Live)
                    </span>
                  ) : isMyShiftDone ? (
                    <span className="flex items-center gap-1 text-primary font-bold bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3" /> Your Shift Completed
                    </span>
                  ) : isJoined ? (
                    <span className="flex items-center gap-1 text-emerald-800 dark:text-emerald-300 font-bold bg-emerald-500/20 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Joined
                    </span>
                  ) : myRegStatus === 'PENDING' ? (
                    <span className="flex items-center gap-1 text-amber-800 dark:text-amber-300 font-bold bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 rounded-full">
                      <Clock className="w-3 h-3 text-amber-600" /> Pending Approval
                    </span>
                  ) : myRegStatus === 'REJECTED' ? (
                    <span className="flex items-center gap-1 text-rose-700 dark:text-rose-300 font-semibold bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 rounded-full">
                      Declined
                    </span>
                  ) : (
                    <span className="text-primary font-semibold bg-primary/10 px-2 py-0.5 rounded-full">
                      Published
                    </span>
                  )}
                  {activity.group && (
                    <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-semibold bg-white/70 dark:bg-black/40 px-2 py-0.5 rounded">
                      <Lock className="w-3 h-3" /> Community Exclusive
                    </span>
                  )}
                </div>
              </div>

              <CardHeader className="pb-2">
                <CardTitle className="text-lg font-bold line-clamp-2 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                  {activity.title}
                </CardTitle>
                <CardDescription className="line-clamp-2 text-xs">
                  {activity.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="flex-1 space-y-2.5 text-xs text-muted-foreground pb-3">
                <div className="flex items-center font-medium text-foreground">
                  <Calendar className="w-4 h-4 mr-2 text-emerald-600 shrink-0" />
                  {format(new Date(activity.date), 'MMMM d, yyyy')}
                </div>
                <div className="flex items-center">
                  <Clock className="w-4 h-4 mr-2 text-emerald-600 shrink-0" />
                  {activity.startTime} - {activity.endTime}
                </div>
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-2 text-emerald-600 shrink-0" />
                  <span className="truncate">{activity.location}</span>
                </div>
                <div className="flex items-center pt-1 border-t">
                  <Users className="w-4 h-4 mr-2 text-emerald-600 shrink-0" />
                  {(() => {
                    const registered = activity._count?.registrations || 0;
                    const remaining = activity.capacity - registered;
                    return remaining > 0 ? (
                      <span><strong className="text-emerald-600 font-bold">{remaining}</strong> spots remaining out of {activity.capacity}</span>
                    ) : (
                      <span className="font-bold text-destructive">Shift Full (0 spots remaining)</span>
                    );
                  })()}
                </div>
              </CardContent>

              <CardFooter className="pt-2 border-t border-border/40">
                <Link to={`/activities/${activity.id}`} className="w-full">
                  <Button
                    variant={isEventCompleted || isMyShiftDone ? 'outline' : 'default'}
                    className={
                      isEventCompleted || isMyShiftDone
                        ? 'w-full text-xs'
                        : isCheckedIn || isJoined
                          ? 'w-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs shadow-sm'
                          : 'w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs shadow-sm'
                    }
                  >
                    {isCheckedIn
                      ? 'Active Shift — View & Check Out'
                      : isMyShiftDone
                        ? 'View Shift & Certificate'
                        : isJoined
                          ? 'Joined — View & Check-In'
                          : myRegStatus === 'PENDING'
                            ? 'Registration Pending — View'
                            : isEventCompleted
                              ? 'View Completed Event'
                              : 'View Details & Register'}
                  </Button>
                </Link>
              </CardFooter>
            </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
