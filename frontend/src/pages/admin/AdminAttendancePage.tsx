/**
 * ============================================================================
 * Source File: frontend/src/pages/admin/AdminAttendancePage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Simplified 1-Click Live Attendance & Passcode Check-In/Check-Out
 *              Desk for Administrators.
 * ============================================================================
 */

import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { 
  Users, CheckCircle2, Key, ArrowLeft, Clock, 
  UserCheck, RefreshCw, Award, Calendar, MapPin, X
} from 'lucide-react';
import { format } from 'date-fns';

export default function AdminAttendancePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const [checkoutModalUser, setCheckoutModalUser] = useState<any>(null);
  const [customHours, setCustomHours] = useState<string>('4.0');
  const [checkoutNotes, setCheckoutNotes] = useState<string>('');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (user?.role !== 'ADMIN') {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-destructive">Admin Access Required</h2>
        <Button onClick={() => navigate('/dashboard')} className="mt-4">Go to Dashboard</Button>
      </div>
    );
  }

  // Fetch Attendance Roster (Poll every 5s for live updates)
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['activity-attendance', id],
    queryFn: async () => (await api.get(`/attendance/activity/${id}`)).data,
    refetchInterval: 5000
  });

  // Admin 1-Click Check-In Mutation
  const checkinMutation = useMutation({
    mutationFn: async (targetUserId: string) => {
      return (await api.post(`/attendance/activity/${id}/checkin`, { targetUserId, method: 'ADMIN_ROSTER' })).data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['activity-attendance', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-activities'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
      setMsg({ type: 'success', text: res.message || 'Volunteer checked in successfully!' });
    },
    onError: (err: any) => {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to check in' });
    }
  });

  // Admin Check-Out Mutation
  const checkoutMutation = useMutation({
    mutationFn: async ({ targetUserId, hours, notes }: { targetUserId: string; hours?: number; notes?: string }) => {
      return (await api.post(`/attendance/activity/${id}/checkout`, {
        targetUserId,
        customHours: hours,
        notes
      })).data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['activity-attendance', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-activities'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
      setCheckoutModalUser(null);
      setMsg({ type: 'success', text: res.message || 'Volunteer shift completed & hours verified!' });
    },
    onError: (err: any) => {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to check out' });
    }
  });

  // Bulk Check-Out Mutation
  const bulkCheckoutMutation = useMutation({
    mutationFn: async () => {
      return (await api.post(`/attendance/activity/${id}/bulk-checkout`)).data;
    },
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['activity-attendance', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-activities'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
      setMsg({ type: 'success', text: res.message || 'All active volunteers checked out successfully!' });
    },
    onError: (err: any) => {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed bulk checkout' });
    }
  });

  // Update Event Status Mutation (Mark Completed / Reopen)
  const updateStatusMutation = useMutation({
    mutationFn: async (status: string) => {
      return (await api.put(`/activities/${id}/status`, { status })).data;
    },
    onSuccess: (_res, status) => {
      queryClient.invalidateQueries({ queryKey: ['activity-attendance', id] });
      queryClient.invalidateQueries({ queryKey: ['admin-activities'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['activity', id] });
      setMsg({ type: 'success', text: status === 'COMPLETED' ? 'Event marked as Completed!' : 'Event reopened as Published.' });
    },
    onError: (err: any) => {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to update event status' });
    }
  });

  if (isLoading) {
    return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground animate-pulse">Loading live attendance desk...</div>;
  }

  if (!data?.activity) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold text-destructive">Activity not found</h2>
        <Button onClick={() => navigate('/admin/activities')} className="mt-4">Back to Activities</Button>
      </div>
    );
  }

  const { activity, stats, roster } = data;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Top Breadcrumb & Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <Button variant="ghost" onClick={() => navigate('/admin/activities')} className="text-xs -ml-3 w-fit">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Activities
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => refetch()} className="text-xs">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
          </Button>
          {activity.status !== 'COMPLETED' ? (
            <Button
              size="sm"
              variant="outline"
              disabled={updateStatusMutation.isPending}
              onClick={() => updateStatusMutation.mutate('COMPLETED')}
              className="text-xs border-emerald-500/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/10"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> Mark Event Completed
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              disabled={updateStatusMutation.isPending}
              onClick={() => updateStatusMutation.mutate('PUBLISHED')}
              className="text-xs text-muted-foreground"
            >
              Reopen Event
            </Button>
          )}
          <Link to={`/activities/${activity.id}`} target="_blank">
            <Button variant="outline" size="sm" className="text-xs">
              View Activity Page
            </Button>
          </Link>
        </div>
      </div>

      {/* Header Banner */}
      <div className="bg-card border rounded-2xl p-6 mb-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                Attendance Management Desk
              </span>
              {activity.group ? (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary">
                  Community: {activity.group.name}
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-muted text-muted-foreground">
                  Public Event
                </span>
              )}
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                activity.status === 'COMPLETED'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30'
                  : 'bg-primary/10 text-primary'
              }`}>
                {activity.status}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">{activity.title}</h1>
            <p className="text-xs sm:text-sm text-muted-foreground flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-emerald-600" /> {format(new Date(activity.date), 'EEEE, MMMM d, yyyy')}</span>
              <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-emerald-600" /> {activity.startTime} - {activity.endTime}</span>
              <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-emerald-600" /> {activity.location}</span>
            </p>
          </div>

          {/* Passcode & Stats Pill */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 text-center">
              <span className="text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400 flex items-center justify-center gap-1">
                <Key className="w-3 h-3" /> Event Passcode
              </span>
              <strong className="text-xl font-mono font-extrabold text-emerald-800 dark:text-emerald-300">
                {activity.checkInCode || 'SERVE26'}
              </strong>
            </div>

            <div className="p-3 bg-muted/40 rounded-xl text-center border">
              <span className="text-xs text-muted-foreground block">Registered</span>
              <strong className="text-lg font-bold text-foreground">{stats.totalRegistered}</strong>
            </div>
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl text-center border border-emerald-200/50">
              <span className="text-xs text-emerald-700 dark:text-emerald-400 block font-medium">Checked In</span>
              <strong className="text-lg font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
                {stats.checkedIn}
              </strong>
            </div>
            <div className="p-3 bg-primary/5 rounded-xl text-center border border-primary/20">
              <span className="text-xs text-primary block font-medium">Completed</span>
              <strong className="text-lg font-bold text-primary">{stats.completed}</strong>
            </div>
          </div>
        </div>
      </div>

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

      {/* Roster Card */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3">
          <div>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-600" /> Attendance Roster
            </CardTitle>
            <CardDescription className="text-xs">
              Click "Check In" as volunteers arrive, and "Check Out" to calculate and verify their service hours.
            </CardDescription>
          </div>

          {stats.checkedIn > 0 && (
            <Button
              onClick={() => bulkCheckoutMutation.mutate()}
              disabled={bulkCheckoutMutation.isPending}
              size="sm"
              className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm shrink-0"
            >
              <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-300" />
              {bulkCheckoutMutation.isPending ? 'Processing...' : `Bulk Check-Out All (${stats.checkedIn}) Checked In`}
            </Button>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {roster.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground space-y-2">
              <Users className="w-10 h-10 text-muted-foreground/30 mx-auto" />
              <p className="text-sm font-medium">No volunteers registered yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/40 border-b">
                  <tr>
                    <th className="px-5 py-3">Volunteer</th>
                    <th className="px-5 py-3">Attendance Status</th>
                    <th className="px-5 py-3">Check-In / Out Timestamps</th>
                    <th className="px-5 py-3">Logged Hours</th>
                    <th className="px-5 py-3 text-right">Quick Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {roster.map((v: any) => {
                    const isCheckedIn = v.attendanceStatus === 'CHECKED_IN';
                    const isCompleted = v.attendanceStatus === 'COMPLETED';

                    return (
                      <tr key={v.userId} className="hover:bg-muted/20 transition-colors">
                        {/* Volunteer info */}
                        <td className="px-5 py-3.5">
                          <div className="font-semibold text-foreground">{v.userName}</div>
                          <div className="text-xs text-muted-foreground font-mono">{v.userEmail}</div>
                          {v.userPhone && <div className="text-[11px] text-muted-foreground">{v.userPhone}</div>}
                        </td>

                        {/* Status badge */}
                        <td className="px-5 py-3.5">
                          {isCheckedIn ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                              Checked In
                            </span>
                          ) : isCompleted ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
                              <CheckCircle2 className="w-3.5 h-3.5 text-primary" /> Completed
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-muted text-muted-foreground">
                              Not Checked In
                            </span>
                          )}
                        </td>

                        {/* Timestamps */}
                        <td className="px-5 py-3.5 text-xs text-muted-foreground space-y-0.5">
                          {v.checkInTime ? (
                            <div>
                              <span className="font-medium text-foreground">In:</span> {format(new Date(v.checkInTime), 'hh:mm a')}
                            </div>
                          ) : (
                            <div><span className="text-muted-foreground/60">—</span></div>
                          )}
                          {v.checkOutTime && (
                            <div>
                              <span className="font-medium text-foreground">Out:</span> {format(new Date(v.checkOutTime), 'hh:mm a')}
                            </div>
                          )}
                        </td>

                        {/* Hours */}
                        <td className="px-5 py-3.5 text-xs">
                          {v.totalHours > 0 ? (
                            <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">
                              {v.totalHours} hrs
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>

                        {/* Quick 1-Click Action Buttons */}
                        <td className="px-5 py-3.5 text-right space-x-2">
                          {!isCheckedIn && !isCompleted && (
                            <Button
                              size="sm"
                              disabled={checkinMutation.isPending}
                              onClick={() => checkinMutation.mutate(v.userId)}
                              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white h-8"
                            >
                              <UserCheck className="w-3.5 h-3.5 mr-1" /> Check In
                            </Button>
                          )}

                          {isCheckedIn && (
                            <Button
                              size="sm"
                              onClick={() => {
                                setCheckoutModalUser(v);
                                const elapsedMs = v.checkInTime ? Math.max(0, Date.now() - new Date(v.checkInTime).getTime()) : 0;
                                const elapsedHours = elapsedMs > 0 ? Math.max(0.1, elapsedMs / 3600000) : 1.0;
                                setCustomHours((Math.round(elapsedHours * 10) / 10).toFixed(1));
                                setCheckoutNotes('');
                              }}
                              className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white h-8 shadow-sm font-medium"
                            >
                              <Clock className="w-3.5 h-3.5 mr-1 text-emerald-200" /> Check Out & Verify
                            </Button>
                          )}

                          {isCompleted && (
                            <span className="text-xs font-semibold text-emerald-600 inline-flex items-center gap-1 bg-emerald-500/10 px-2 py-1 rounded-full">
                              <Award className="w-3.5 h-3.5 text-emerald-600" /> {v.totalHours} hrs Logged
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Checkout Modal with Glassmorphism and Exact Time Breakdown */}
      {checkoutModalUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-modal w-full max-w-md rounded-3xl border border-white/60 dark:border-white/10 shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-foreground">Verify & Complete Shift</h3>
                  <p className="text-xs text-muted-foreground">{checkoutModalUser.userName}</p>
                </div>
              </div>
              <button onClick={() => setCheckoutModalUser(null)} className="text-muted-foreground hover:text-foreground p-1 rounded-md transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Time breakdown details */}
            <div className="glass-card p-4 rounded-2xl text-xs space-y-2">
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">Check-In Time:</span>
                <span className="font-semibold text-foreground">
                  {checkoutModalUser.checkInTime ? format(new Date(checkoutModalUser.checkInTime), 'hh:mm a') : 'Recorded'}
                </span>
              </div>
              <div className="flex justify-between py-1 border-b border-border/50">
                <span className="text-muted-foreground">Check-Out Time:</span>
                <span className="font-semibold text-foreground">{format(new Date(), 'hh:mm a')} (Now)</span>
              </div>
              <div className="flex justify-between py-1 items-center">
                <span className="text-muted-foreground">Actual Elapsed:</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                  {checkoutModalUser.checkInTime 
                    ? `${(Math.max(0.1, (Date.now() - new Date(checkoutModalUser.checkInTime).getTime()) / 3600000)).toFixed(1)} hrs`
                    : '1.0 hr'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-foreground">Verified Service Hours</label>
                {checkoutModalUser.checkInTime && (
                  <button
                    type="button"
                    onClick={() => {
                      const elapsed = Math.max(0.1, (Date.now() - new Date(checkoutModalUser.checkInTime).getTime()) / 3600000);
                      setCustomHours((Math.round(elapsed * 10) / 10).toFixed(1));
                    }}
                    className="text-[11px] text-emerald-600 hover:underline font-medium"
                  >
                    Reset to Actual Elapsed
                  </button>
                )}
              </div>
              <Input
                type="number"
                step="0.1"
                min="0.1"
                value={customHours}
                onChange={(e) => setCustomHours(e.target.value)}
                placeholder="e.g. 2.5"
                className="glass-input font-bold text-base h-11"
                required
              />
              <p className="text-[11px] text-muted-foreground">Adjust hours if necessary, or confirm the calculated duration above.</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">Supervisor Notes (Optional)</label>
              <Input
                value={checkoutNotes}
                onChange={(e) => setCheckoutNotes(e.target.value)}
                placeholder="e.g. Completed all assigned tasks successfully"
                className="glass-input text-xs"
              />
            </div>

            <div className="flex gap-2.5 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCheckoutModalUser(null)}
                className="flex-1 text-xs"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => checkoutMutation.mutate({
                  targetUserId: checkoutModalUser.userId,
                  hours: Number(customHours) || 1.0,
                  notes: checkoutNotes
                })}
                disabled={checkoutMutation.isPending}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md"
              >
                {checkoutMutation.isPending ? 'Saving...' : 'Confirm & Log Hours'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
