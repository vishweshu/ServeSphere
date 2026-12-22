/**
 * ============================================================================
 * Source File: frontend/src/pages/public/ActivityDetailsPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Detailed view for community service activities with volunteer registration,
 *              group-exclusive access verification, and live QR/passcode check-in & checkout.
 * ============================================================================
 */

import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/Card';
import { Input } from '@/components/Input';
import { 
  MapPin, Calendar, Clock, Users, ArrowLeft, Lock, Key, 
  CheckCircle2, Sparkles, ShieldCheck, X, Award
} from 'lucide-react';
import { format } from 'date-fns';
import { useState, useEffect } from 'react';
import RequestCertificateModal from '@/components/RequestCertificateModal';
import CertificateDocument from '@/components/CertificateDocument';

export default function ActivityDetailsPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const [passcodeInput, setPasscodeInput] = useState(searchParams.get('code') || '');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [requestingCert, setRequestingCert] = useState(false);
  const [viewingCert, setViewingCert] = useState<any>(null);
  const [showCheckoutConfirm, setShowCheckoutConfirm] = useState(false);
  const [checkoutNotes, setCheckoutNotes] = useState('');

  // Live timer state for checked-in volunteer
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Fetch Activity Details (Backend enforces group membership check)
  const { data: activity, isLoading, error: activityError } = useQuery({
    queryKey: ['activity', id],
    queryFn: async () => (await api.get(`/activities/${id}`)).data,
    retry: false
  });

  // Fetch Volunteer's Personal Attendance / Check-In Status
  const { data: attendanceStatus, refetch: refetchAttendance } = useQuery({
    queryKey: ['my-attendance', id],
    queryFn: async () => (await api.get(`/attendance/my-status/${id}`)).data,
    enabled: !!user && user.role !== 'ADMIN' && !activityError,
    refetchInterval: 5000 // Poll status every 5s
  });

  // Fetch Volunteer's Currently Active Shift (to prevent double check-in)
  const { data: activeShift } = useQuery({
    queryKey: ['my-active-shift'],
    queryFn: async () => (await api.get('/attendance/my-active-shift')).data,
    enabled: !!user && user.role !== 'ADMIN',
    refetchInterval: 10000
  });

  // Registration Mutation
  const registerMutation = useMutation({
    mutationFn: async () => (await api.post(`/activities/${id}/register`)).data,
    onSuccess: () => {
      setMsg({ type: 'success', text: 'Registered successfully! Your registration is now active.' });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
      queryClient.invalidateQueries({ queryKey: ['my-attendance', id] });
      queryClient.invalidateQueries({ queryKey: ['my-registrations'] });
    },
    onError: (err: any) => {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to register' });
    }
  });

  // Check-In Mutation
  const checkinMutation = useMutation({
    mutationFn: async (code?: string) => {
      return (await api.post(`/attendance/activity/${id}/checkin`, {
        passcode: code || passcodeInput,
        method: '1-CLICK'
      })).data;
    },
    onSuccess: (res) => {
      setMsg({ type: 'success', text: res.message || 'Checked in successfully! Shift started.' });
      refetchAttendance();
      queryClient.invalidateQueries({ queryKey: ['my-attendance', id] });
      queryClient.invalidateQueries({ queryKey: ['my-active-shift'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
    },
    onError: (err: any) => {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Check-in failed. Please verify passcode.' });
    }
  });

  // Check-Out Mutation with exact calculated hours
  const checkoutMutation = useMutation({
    mutationFn: async (notesText?: string) => {
      return (await api.post(`/attendance/activity/${id}/checkout`, {
        notes: notesText || checkoutNotes
      })).data;
    },
    onSuccess: (res) => {
      setShowCheckoutConfirm(false);
      setMsg({ type: 'success', text: res.message || 'Check-out complete! Exact verified hours recorded.' });
      refetchAttendance();
      queryClient.invalidateQueries({ queryKey: ['my-attendance', id] });
      queryClient.invalidateQueries({ queryKey: ['my-active-shift'] });
      queryClient.invalidateQueries({ queryKey: ['my-certificates'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-activities'] });
    },
    onError: (err: any) => {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Check-out failed.' });
    }
  });

  // Timer effect when checked in
  useEffect(() => {
    let interval: any = null;
    if (attendanceStatus?.participationStatus === 'CHECKED_IN' && attendanceStatus.checkInTime) {
      const startTime = new Date(attendanceStatus.checkInTime).getTime();
      const updateTimer = () => {
        const diffSecs = Math.max(0, Math.floor((Date.now() - startTime) / 1000));
        setElapsedSeconds(diffSecs);
      };
      updateTimer();
      interval = setInterval(updateTimer, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [attendanceStatus?.participationStatus, attendanceStatus?.checkInTime]);

  const formatTimer = (totalSecs: number) => {
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (isLoading) return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground animate-pulse">Loading activity...</div>;

  // Handle 403 / Group Restricted error
  const isRestrictedError = activityError && (activityError as any).response?.status === 403;
  const restrictedData = isRestrictedError ? (activityError as any).response?.data : null;

  if (isRestrictedError) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 -ml-3 text-xs">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>

        <Card className="border-amber-500/40 bg-card shadow-lg">
          <CardHeader className="text-center pb-3">
            <div className="w-12 h-12 rounded-full bg-amber-500/15 text-amber-600 flex items-center justify-center mx-auto mb-2">
              <Lock className="w-6 h-6" />
            </div>
            <CardTitle className="text-2xl font-bold">Community Exclusive Activity</CardTitle>
            <CardDescription className="text-sm">
              This volunteer opportunity is restricted to verified members of{' '}
              <strong className="text-foreground">{restrictedData?.groupName || 'the organizing community'}</strong>.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6 text-center pt-2">
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              To view event objectives, location coordinates, tasks, and register for this shift, you must first join the community.
            </p>

            {user ? (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                {restrictedData?.groupId && (
                  <Link to={`/communities/${restrictedData.groupId}`}>
                    <Button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 shadow-sm">
                      <Key className="w-4 h-4 mr-2" /> Enter Key to Join {restrictedData.groupName || 'Community'}
                    </Button>
                  </Link>
                )}
                <Link to="/communities">
                  <Button variant="outline" className="text-sm">
                    Browse All Communities
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                <Button onClick={() => navigate('/login')} className="bg-emerald-600 hover:bg-emerald-700 text-white px-8">
                  Log In to ServeSphere
                </Button>
                <p className="text-xs text-muted-foreground">New volunteer? <Link to="/register" className="text-emerald-600 underline font-medium">Create an account</Link></p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!activity) return <div className="text-center py-20 text-destructive">Activity not found</div>;

  const registeredCount = activity._count?.registrations || 0;
  const spotsRemaining = Math.max(0, activity.capacity - registeredCount);
  const isCheckedIn = attendanceStatus?.participationStatus === 'CHECKED_IN';
  const isCompleted = attendanceStatus?.participationStatus === 'COMPLETED';
  const isRegistered = attendanceStatus?.registrationStatus === 'APPROVED' || attendanceStatus?.registrationStatus === 'COMPLETED';
  const toDateKey = (value: Date | string) =>
    new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(value));
  const eventDayKey = activity.date ? toDateKey(activity.date) : null;
  const todayKey = toDateKey(new Date());
  const isTodayEvent = !eventDayKey || eventDayKey === todayKey;
  const isFutureEvent = Boolean(eventDayKey && eventDayKey > todayKey);
  const checkedInElsewhere = Boolean(activeShift && activeShift.activityId !== activity.id);
  const canCheckIn = isTodayEvent && !checkedInElsewhere;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 -ml-4 text-xs">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back
      </Button>

      {/* Group Badge or Public Banner */}
      {activity.group && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Users className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider block">
                Exclusive Community Event
              </span>
              <p className="text-sm font-semibold text-foreground">
                Hosted by: <Link to={`/communities/${activity.group.id}`} className="underline hover:text-emerald-600">{activity.group.name}</Link>
              </p>
            </div>
          </div>
          <Link to={`/communities/${activity.group.id}`}>
            <Button variant="outline" size="sm" className="text-xs border-emerald-500/30 text-emerald-700 dark:text-emerald-300 shrink-0">
              View Community Hub
            </Button>
          </Link>
        </div>
      )}

      {msg && (
        <div className={`mb-6 p-4 rounded-xl text-sm font-medium border flex items-center justify-between ${
          msg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          <span>{msg.text}</span>
          <button onClick={() => setMsg(null)} className="p-1 rounded-md opacity-60 hover:opacity-100 transition-opacity">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left 2 Cols: Details & Objectives & Live Check-in card */}
        <div className="md:col-span-2 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <div className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold">
                {activity.category}
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                activity.status === 'COMPLETED'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-primary/10 text-primary'
              }`}>
                {activity.status}
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3 text-foreground">{activity.title}</h1>
            <p className="text-base sm:text-lg text-muted-foreground whitespace-pre-wrap leading-relaxed">{activity.description}</p>
          </div>

          {/* ================================================================= */}
          {/* LIVE CHECK-IN & CHECK-OUT ATTENDANCE WIDGET (For Volunteers)      */}
          {/* ================================================================= */}
          {/* ================================================================= */}
          {/* LIVE CHECK-IN & CHECK-OUT ATTENDANCE WIDGET (For Volunteers)      */}
          {/* ================================================================= */}
          {user && user.role !== 'ADMIN' && (
            <div className="clay-card rounded-3xl p-6 shadow-xl relative overflow-hidden">
              {/* Subtle ambient light gradient inside card */}
              <div className="absolute -top-16 -right-16 w-48 h-48 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-emerald-600" /> Volunteer Attendance Desk
                </span>
                {isCheckedIn ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white flex items-center gap-1.5 shadow-sm animate-pulse">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" /> Shift Active & Recording
                  </span>
                ) : isCompleted ? (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-primary/15 text-primary border border-primary/20 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Shift Completed & Verified
                  </span>
                ) : isRegistered ? (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                    Ready for Check-In
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                    Registration Required
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {/* 1. If Checked In: Live Timer and Complete Shift Button */}
                {isCheckedIn && (
                  <div className="space-y-4">
                    <div className="glass-panel p-5 rounded-2xl border border-emerald-500/30 text-center space-y-2">
                      <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300 uppercase tracking-wider block">
                        Live Volunteering Stopwatch
                      </span>
                      <div className="font-mono text-4xl sm:text-5xl font-extrabold tracking-widest text-emerald-700 dark:text-emerald-400">
                        {formatTimer(elapsedSeconds)}
                      </div>
                      <div className="flex items-center justify-center gap-3 text-xs text-muted-foreground pt-1">
                        <span>
                          Started at: <strong className="text-foreground">{attendanceStatus.checkInTime && format(new Date(attendanceStatus.checkInTime), 'hh:mm a')}</strong>
                        </span>
                        <span>•</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold font-mono">
                          ~{Math.max(0.1, elapsedSeconds / 3600).toFixed(1)} hrs elapsed
                        </span>
                      </div>
                    </div>

                    <Button
                      onClick={() => setShowCheckoutConfirm(true)}
                      className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md h-12 rounded-xl transition-all hover:scale-[1.01]"
                    >
                      <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-200" />
                      Complete Shift & Check Out
                    </Button>
                  </div>
                )}

                {/* 2. If Completed: Show Verified Hours & Certificate Button */}
                {isCompleted && (
                  <div className="space-y-3">
                    <div className="p-5 rounded-2xl glass-panel border border-emerald-500/30 text-center space-y-1.5">
                      <div className="text-3xl font-extrabold text-emerald-700 dark:text-emerald-400 flex items-center justify-center gap-2">
                        <Award className="w-8 h-8 text-emerald-600 inline-block" />
                        <span>{attendanceStatus.totalHours} Verified Service Hours</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Your shift has been verified and credited towards your official community service portfolio.
                      </p>
                    </div>

                    <Button
                      onClick={() => setRequestingCert(true)}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md h-11 rounded-xl"
                    >
                      <Sparkles className="w-4 h-4 mr-2 text-amber-300" />
                      Claim Certificate of Completion
                    </Button>
                  </div>
                )}

                {/* 3. If Not Checked In yet (Ready): 1-Click Check In or Passcode */}
                {!isCheckedIn && !isCompleted && isRegistered && (
                  <div className="space-y-3">
                    {checkedInElsewhere ? (
                      <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1.5">
                        <p className="font-semibold text-amber-800 dark:text-amber-300">
                          Already checked in to &ldquo;{activeShift.activity?.title || 'another event'}&rdquo;
                        </p>
                        <p className="text-muted-foreground text-[11px]">
                          You can only be checked in to one event at a time. Check out from your active shift first.
                        </p>
                        <Link to={`/activities/${activeShift.activityId}`} className="inline-block text-[11px] font-bold text-amber-700 dark:text-amber-300 underline">
                          Go to active event &rarr;
                        </Link>
                      </div>
                    ) : !isTodayEvent ? (
                      <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs space-y-1">
                        <p className="font-semibold text-amber-800 dark:text-amber-300">
                          {isFutureEvent
                            ? `Check-in opens on ${format(new Date(activity.date), 'MMMM d, yyyy')}`
                            : `Event date (${format(new Date(activity.date), 'MMMM d, yyyy')}) has passed`}
                        </p>
                        <p className="text-muted-foreground text-[11px]">
                          The shift timer can only be started on the scheduled event date.
                        </p>
                      </div>
                    ) : (
                      <div className="p-3.5 rounded-2xl glass-panel border border-border/80 text-xs space-y-1">
                        <div className="font-semibold text-foreground flex items-center justify-between">
                          <span>Arrived at the volunteer location?</span>
                          {activity.checkInCode && (
                            <button
                              type="button"
                              onClick={() => setPasscodeInput(activity.checkInCode)}
                              className="font-mono font-bold text-[11px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 hover:bg-emerald-500/20"
                              title="Click to auto-fill passcode"
                            >
                              Code: {activity.checkInCode}
                            </button>
                          )}
                        </div>
                        <p className="text-muted-foreground text-[11px]">
                          Click "1-Click Check In" below to start your shift stopwatch and record exact verified hours.
                        </p>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      {activity.checkInCode && canCheckIn && (
                        <div className="relative flex-1">
                          <Key className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
                          <Input
                            placeholder="Passcode (optional)"
                            value={passcodeInput}
                            onChange={(e) => setPasscodeInput(e.target.value.toUpperCase())}
                            className="pl-9 glass-input uppercase font-mono tracking-widest font-bold h-11 text-xs"
                            maxLength={10}
                          />
                        </div>
                      )}
                      <Button
                        onClick={() => checkinMutation.mutate(passcodeInput || activity.checkInCode || '')}
                        disabled={checkinMutation.isPending || !canCheckIn}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold px-8 h-11 rounded-xl shadow-md shrink-0 flex-1 sm:flex-initial"
                      >
                        {checkinMutation.isPending
                          ? 'Checking In...'
                          : checkedInElsewhere
                            ? 'Check Out Active Shift First'
                            : !isTodayEvent
                              ? (isFutureEvent ? 'Check-In Opens on Event Date' : 'Event Date Passed')
                              : '1-Click Check In Now'}
                      </Button>
                    </div>
                  </div>
                )}

                {!isRegistered && activity.status === 'COMPLETED' && (
                  <div className="p-4 rounded-2xl glass-panel border text-center space-y-1">
                    <p className="text-xs font-semibold text-foreground">This event has already been completed.</p>
                    <p className="text-[11px] text-muted-foreground">Registrations and check-ins are closed.</p>
                  </div>
                )}

                {!isRegistered && activity.status !== 'COMPLETED' && (
                  <div className="p-4 rounded-2xl glass-panel border text-center space-y-2">
                    <p className="text-xs text-muted-foreground">
                      To check in and record service hours, register for this activity first.
                    </p>
                    {spotsRemaining > 0 && (
                      <Button
                        size="sm"
                        onClick={() => registerMutation.mutate()}
                        disabled={registerMutation.isPending}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-6"
                      >
                        {registerMutation.isPending ? 'Registering...' : 'Register & Check In'}
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Checkout Confirmation Modal with Exact Time Breakdown */}
          {showCheckoutConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
              <div className="glass-modal w-full max-w-md rounded-3xl border border-white/60 dark:border-white/10 shadow-2xl p-6 space-y-5">
                <div className="flex items-center justify-between border-b pb-3">
                  <div className="flex items-center space-x-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-foreground">Complete Volunteer Shift</h3>
                      <p className="text-xs text-muted-foreground">Verify your exact service duration</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowCheckoutConfirm(false)}
                    className="text-muted-foreground hover:text-foreground p-1 rounded-md transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="glass-card p-4 rounded-2xl space-y-2.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-border/50">
                    <span className="text-muted-foreground">Activity:</span>
                    <strong className="text-foreground text-right truncate max-w-[220px]">{activity.title}</strong>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/50">
                    <span className="text-muted-foreground">Check-In Time:</span>
                    <span className="font-semibold text-foreground">
                      {attendanceStatus?.checkInTime ? format(new Date(attendanceStatus.checkInTime), 'hh:mm a') : 'Recorded'}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/50">
                    <span className="text-muted-foreground">Check-Out Time:</span>
                    <span className="font-semibold text-foreground">{format(new Date(), 'hh:mm a')} (Now)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-border/50">
                    <span className="text-muted-foreground">Active Duration:</span>
                    <span className="font-mono font-bold text-foreground">{formatTimer(elapsedSeconds)}</span>
                  </div>
                  <div className="flex justify-between py-1.5 items-center bg-emerald-500/10 px-2 rounded-lg">
                    <span className="font-semibold text-emerald-800 dark:text-emerald-300">Exact Verified Hours:</span>
                    <span className="font-bold text-base text-emerald-700 dark:text-emerald-300 font-mono">
                      {Math.max(0.1, elapsedSeconds / 3600).toFixed(1)} hrs
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground block">
                    Session Notes (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Coordinated tree planting, registration help"
                    value={checkoutNotes}
                    onChange={(e) => setCheckoutNotes(e.target.value)}
                    className="w-full text-xs rounded-xl border border-input bg-card/60 px-3 py-2"
                  />
                </div>

                <div className="flex gap-2.5 pt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowCheckoutConfirm(false)}
                    className="flex-1 text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => checkoutMutation.mutate(checkoutNotes)}
                    disabled={checkoutMutation.isPending}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md"
                  >
                    {checkoutMutation.isPending ? 'Logging...' : 'Confirm & Log Hours'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Objectives & Requirements Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Objectives & Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div>
                <h4 className="font-semibold text-foreground mb-1">Key Objectives</h4>
                <p className="text-muted-foreground">{activity.objectives || "No specific objectives listed."}</p>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-1">Volunteer Requirements</h4>
                <p className="text-muted-foreground">{activity.requirements || "No special requirements. Open to all registered participants."}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Col: Sticky Activity Details & Registration Card */}
        <div>
          <Card className="sticky top-24 shadow-md">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Event Schedule</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-start space-x-3 text-muted-foreground">
                <Calendar className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground text-sm">Date</p>
                  <p className="text-xs">{format(new Date(activity.date), 'EEEE, MMMM d, yyyy')}</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3 text-muted-foreground">
                <Clock className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground text-sm">Shift Hours</p>
                  <p className="text-xs">{activity.startTime} - {activity.endTime}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-muted-foreground">
                <MapPin className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground text-sm">Location</p>
                  <p className="text-xs">{activity.location}</p>
                </div>
              </div>

              <div className="flex items-start space-x-3 text-muted-foreground">
                <Users className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-foreground text-sm">Capacity</p>
                  {spotsRemaining > 0 ? (
                    <p className="text-xs"><strong className="text-emerald-600">{spotsRemaining}</strong> spots remaining of {activity.capacity}</p>
                  ) : (
                    <p className="text-xs font-bold text-destructive">Shift Full (0 spots remaining)</p>
                  )}
                </div>
              </div>

              {/* Progress bar for capacity */}
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${spotsRemaining > 0 ? 'bg-emerald-500' : 'bg-destructive'}`}
                  style={{ width: `${Math.min((registeredCount / activity.capacity) * 100, 100)}%` }}
                />
              </div>

              <div className="pt-3 border-t space-y-3">
                {!user ? (
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => navigate('/login')}>
                    Login to Register
                  </Button>
                ) : user.role === 'ADMIN' ? (
                  <div className="space-y-2">
                    <p className="text-xs text-center text-muted-foreground italic">You are logged in as Administrator</p>
                    <Link to={`/admin/activities/${activity.id}/attendance`}>
                      <Button className="w-full bg-emerald-700 hover:bg-emerald-800 text-white text-xs">
                        <ShieldCheck className="w-4 h-4 mr-1.5" /> Open Live Attendance Desk
                      </Button>
                    </Link>
                  </div>
                ) : isRegistered ? (
                  <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl text-center border border-emerald-200/50">
                    <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" /> You are Registered!
                    </span>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Use the Attendance pass on the left to check in.</p>
                  </div>
                ) : activity.status === 'COMPLETED' ? (
                  <Button className="w-full" size="lg" variant="outline" disabled>
                    Event Completed
                  </Button>
                ) : spotsRemaining <= 0 ? (
                  <Button className="w-full" size="lg" disabled>
                    Activity Full
                  </Button>
                ) : (
                  <Button 
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold" 
                    size="lg" 
                    onClick={() => registerMutation.mutate()}
                    disabled={registerMutation.isPending}
                  >
                    {registerMutation.isPending ? 'Submitting...' : 'Register as Volunteer'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Certificate Request Modal */}
      {requestingCert && (
        <RequestCertificateModal
          activity={activity}
          onClose={() => setRequestingCert(false)}
          onSuccess={(cert) => {
            setRequestingCert(false);
            setViewingCert(cert);
          }}
        />
      )}

      {/* Certificate Viewer Modal */}
      {viewingCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto animate-in fade-in">
          <div className="relative w-full max-w-5xl my-auto">
            <CertificateDocument certificate={viewingCert} onClose={() => setViewingCert(null)} showActions={true} />
          </div>
        </div>
      )}
    </div>
  );
}
