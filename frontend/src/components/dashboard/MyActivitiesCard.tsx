import React from 'react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Award, Sparkles, ArrowRight, MapPin } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/Card';
import { Button } from '@/components/Button';

interface Props {
  registrations: any[];
  isLoading: boolean;
  certificates: any[];
  activeShift: any;
  onCheckin: (params: { activityId: string; code?: string }) => void;
  onCheckout: (activityId: string) => void;
  isCheckingIn: boolean;
  isCheckingOut: boolean;
  onSelectCert: (cert: any) => void;
  onRequestCert: (activity: any) => void;
}

const toDateKey = (value: Date | string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));

export const MyActivitiesCard: React.FC<Props> = ({
  registrations,
  isLoading,
  certificates,
  activeShift,
  onCheckin,
  onCheckout,
  isCheckingIn,
  isCheckingOut,
  onSelectCert,
  onRequestCert
}) => {
  return (
    <Card className="glass-card shadow-md rounded-3xl">
      <CardHeader className="flex flex-row items-center justify-between pb-4">
        <div>
          <CardTitle className="text-lg">My Activities & Shifts</CardTitle>
          <CardDescription className="text-xs">Check in to active shifts, log exact hours, and claim certificates.</CardDescription>
        </div>
        <Link to="/activities">
          <Button variant="ghost" size="sm" className="text-xs text-primary">
            Browse More <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground animate-pulse text-xs">Loading activities...</div>
        ) : !registrations?.length ? (
          <div className="text-center py-10 text-muted-foreground text-sm space-y-2">
            <p>You have not registered for any activities yet.</p>
            <Link to="/activities"><Button variant="outline" size="sm" className="text-xs mt-2">Explore opportunities</Button></Link>
          </div>
        ) : (
          <div className="space-y-3.5">
            {registrations.map((reg: any) => {
              const cert = certificates?.find((c: any) => c.activityId === reg.activityId);
              const isDone = reg.status === 'COMPLETED' || reg.activity?.status === 'COMPLETED';
              const isLive = activeShift?.activityId === reg.activityId;
              const otherShiftActive = Boolean(activeShift && activeShift.activityId !== reg.activityId);
              const eventDayKey = reg.activity?.date ? toDateKey(reg.activity.date) : null;
              const todayKey = toDateKey(new Date());
              const isTodayEvent = !eventDayKey || eventDayKey === todayKey;
              const isFutureEvent = Boolean(eventDayKey && eventDayKey > todayKey);
              const disableCheckIn = isCheckingIn || otherShiftActive || !isTodayEvent;

              return (
                <div key={reg.id} className="p-4 rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 hover:shadow-sm transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        {reg.activity?.category || 'Volunteering'}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        isLive ? 'bg-emerald-500 text-white animate-pulse' :
                        isDone ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' :
                        reg.status === 'APPROVED' ? 'bg-primary/10 text-primary' : 'bg-amber-500/10 text-amber-600'
                      }`}>
                        {isLive ? 'Checked In (Active)' : isDone ? 'Completed' : reg.status}
                      </span>
                    </div>

                    <h4 className="font-bold text-base text-foreground leading-snug">{reg.activity?.title}</h4>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground pt-0.5">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-primary" />
                        {reg.activity?.date ? format(new Date(reg.activity.date), 'EEE, MMM d, yyyy') : 'Scheduled'}
                      </span>
                      {reg.activity?.startTime && (
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-primary" />
                          {reg.activity.startTime} - {reg.activity.endTime}
                        </span>
                      )}
                      {reg.activity?.location && (
                        <span className="flex items-center gap-1 truncate max-w-[200px]">
                          <MapPin className="w-3.5 h-3.5 text-primary" />
                          {reg.activity.location}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {isLive ? (
                      <Button size="sm" onClick={() => onCheckout(reg.activityId)} disabled={isCheckingOut} className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white">
                        <Clock className="w-3.5 h-3.5 mr-1" /> Check Out
                      </Button>
                    ) : !isDone && reg.status === 'APPROVED' ? (
                      <Button
                        size="sm"
                        onClick={() => onCheckin({ activityId: reg.activityId, code: reg.activity?.checkInCode })}
                        disabled={disableCheckIn}
                        title={
                          otherShiftActive
                            ? 'Check out from your active event first'
                            : !isTodayEvent
                              ? 'Check-in is only allowed on the event date'
                              : 'Start your shift timer'
                        }
                        className="text-xs bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white"
                      >
                        {otherShiftActive
                          ? 'Check Out First'
                          : !isTodayEvent
                            ? (isFutureEvent && reg.activity?.date ? `Opens ${format(new Date(reg.activity.date), 'MMM d')}` : 'Date Passed')
                            : '1-Click Check In'}
                      </Button>
                    ) : (
                      <Link to={`/activities/${reg.activityId}`}><Button size="sm" variant="outline" className="text-xs glass-panel">Details</Button></Link>
                    )}

                    {cert ? (
                      cert.status === 'ISSUED' ? (
                        <Button size="sm" className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm" onClick={() => onSelectCert(cert)}>
                          <Award className="w-3.5 h-3.5 mr-1 text-amber-300" /> Certificate
                        </Button>
                      ) : (
                        <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-1.5 rounded-full border border-amber-500/20 flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-500" /> Awaiting Issue
                        </span>
                      )
                    ) : isDone ? (
                      <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm" onClick={() => onRequestCert(reg.activity)}>
                        <Sparkles className="w-3.5 h-3.5 mr-1 text-amber-300" /> Request Certificate
                      </Button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MyActivitiesCard;
