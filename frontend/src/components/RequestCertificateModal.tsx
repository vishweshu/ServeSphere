/**
 * ============================================================================
 * Source File: frontend/src/components/RequestCertificateModal.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Modal interface allowing volunteers to claim/request their certificate 
 *              with exact verified hours or no time options, styled with glassmorphism.
 * ============================================================================
 */

import React, { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';
import { Button } from './Button';
import { Award, CheckCircle2, Sparkles, X, Clock, Calendar, AlertCircle, EyeOff } from 'lucide-react';
import { format } from 'date-fns';

interface Props {
  activity: { id: string; title: string; category?: string; date: string | Date; startTime?: string; endTime?: string; location?: string };
  onClose: () => void;
  onSuccess?: (certificate: any) => void;
}

export const RequestCertificateModal: React.FC<Props> = ({ activity, onClose, onSuccess }) => {
  const queryClient = useQueryClient();
  const [feedback, setFeedback] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [issuedCert, setIssuedCert] = useState<any>(null);
  const [includeTime, setIncludeTime] = useState<boolean>(true);

  // Fetch actual attendance status for exact hours
  const { data: attendanceData } = useQuery({
    queryKey: ['my-attendance', activity.id],
    queryFn: async () => (await api.get(`/attendance/my-status/${activity.id}`)).data,
    enabled: !!activity.id
  });

  const verifiedHours = attendanceData?.totalHours && attendanceData.totalHours > 0
    ? attendanceData.totalHours
    : (() => {
        if (activity.startTime && activity.endTime) {
          const [sh, sm] = activity.startTime.split(':').map(Number);
          const [eh, em] = activity.endTime.split(':').map(Number);
          const diff = (eh + (em || 0) / 60) - (sh + (sm || 0) / 60);
          return diff > 0 ? parseFloat(diff.toFixed(1)) : null;
        }
        return null;
      })();

  useEffect(() => {
    // If no verified hours exist, default to no time
    if (!verifiedHours) {
      setIncludeTime(false);
    }
  }, [verifiedHours]);

  const requestMutation = useMutation({
    mutationFn: async () => {
      setErrorMsg('');
      return (await api.post('/certificates/request', {
        activityId: activity.id,
        feedback,
        notes,
        hours: includeTime && verifiedHours ? verifiedHours : 0,
        noTime: !includeTime
      })).data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['my-certificates'] });
      queryClient.invalidateQueries({ queryKey: ['my-registrations'] });
      setIssuedCert(data.certificate);
      if (onSuccess) onSuccess(data.certificate);
    },
    onError: (err: any) => setErrorMsg(err.response?.data?.error || 'Failed to request certificate.')
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
      <div className="glass-modal w-full max-w-lg rounded-3xl border border-white/60 dark:border-white/10 shadow-2xl overflow-hidden">
        {/* Header with glassmorphism gradient */}
        <div className="bg-gradient-to-r from-emerald-700/90 via-teal-800/90 to-emerald-900/90 backdrop-blur-md p-6 text-white relative border-b border-white/10">
          <button onClick={onClose} className="absolute top-4 right-4 text-white/80 hover:text-white p-1.5 rounded-full hover:bg-white/10 transition-colors">
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center space-x-3.5">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center border border-white/25 shadow-inner">
              <Award className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">Claim Official Certificate</h2>
              <p className="text-xs text-emerald-100/90">Verified accreditation for your community service</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          {issuedCert ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 rounded-full mx-auto flex items-center justify-center shadow-md">
                <CheckCircle2 className="w-10 h-10 text-emerald-600" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-xl font-bold text-foreground">
                  {issuedCert.status === 'ISSUED' ? 'Certificate Issued!' : 'Request Sent to Administrator!'}
                </h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  {issuedCert.status === 'ISSUED'
                    ? `Your certificate for "${activity.title}" has been issued.`
                    : `Your certificate request for "${activity.title}" is now awaiting Administrator review. Once the admin approves and issues it, you can view and download your credential.`}
                </p>
                <div className="inline-block mt-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full font-mono text-xs text-amber-700 dark:text-amber-300 font-bold">
                  Status: {issuedCert.status === 'ISSUED' ? 'OFFICIALLY ISSUED' : 'PENDING ADMIN APPROVAL'}
                </div>
              </div>
              <div className="pt-3 flex gap-3 justify-center">
                {issuedCert.status === 'ISSUED' ? (
                  <Button onClick={() => { onClose(); window.location.href = `/certificates/${issuedCert.certificateId}`; }} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md text-xs">
                    <Award className="w-4 h-4 mr-1.5" /> View & Print Certificate
                  </Button>
                ) : (
                  <Button onClick={() => { onClose(); window.location.href = '/my-certificates'; }} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md text-xs">
                    View My Requests
                  </Button>
                )}
                <Button variant="outline" onClick={onClose} className="text-xs">Done</Button>
              </div>
            </div>
          ) : (
            <>
              {/* Activity Info Glass Card */}
              <div className="glass-card p-4 rounded-2xl border border-white/60 dark:border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="font-semibold uppercase text-emerald-700 dark:text-emerald-400">{activity.category || 'Volunteering'}</span>
                  <span className="flex items-center gap-1 font-medium"><Calendar className="w-3.5 h-3.5" />{format(new Date(activity.date), 'MMM d, yyyy')}</span>
                </div>
                <h4 className="font-bold text-base text-foreground">{activity.title}</h4>
                <div className="flex items-center gap-3 text-xs text-muted-foreground pt-1">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-primary" />{activity.startTime && activity.endTime ? `${activity.startTime} - ${activity.endTime}` : 'Completed'}</span>
                  {activity.location && <span className="truncate max-w-[200px]">{activity.location}</span>}
                </div>
              </div>

              {/* Exact Hours vs No Time Choice */}
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-foreground block">
                  Certificate Time Citation
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIncludeTime(true)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      includeTime
                        ? 'border-emerald-500/80 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100 shadow-sm ring-1 ring-emerald-500/30'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-muted-foreground hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs text-foreground mb-1">
                      <Clock className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Exact Time</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {verifiedHours 
                        ? `Display exact ${verifiedHours} verified hours`
                        : 'Record verified hours on certificate'}
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIncludeTime(false)}
                    className={`p-3.5 rounded-xl border text-left transition-all ${
                      !includeTime
                        ? 'border-emerald-500/80 bg-emerald-500/10 text-emerald-900 dark:text-emerald-100 shadow-sm ring-1 ring-emerald-500/30'
                        : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-muted-foreground hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold text-xs text-foreground mb-1">
                      <EyeOff className="w-3.5 h-3.5 text-emerald-600" />
                      <span>No Time (General)</span>
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Issue completion recognition without hours
                    </div>
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-xs text-destructive flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-foreground">
                    Reflection & Learnings <span className="text-muted-foreground font-normal">(Optional)</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="What did you achieve or learn during this activity?"
                    value={feedback}
                    onChange={(e) => setFeedback(e.target.value)}
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-foreground focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1 text-foreground">
                    Notes for Organizer <span className="text-muted-foreground font-normal">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="E.g., Coordinated student team, registration desk"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-foreground focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-border/60">
                <Button variant="ghost" size="sm" onClick={onClose} disabled={requestMutation.isPending} className="text-xs">
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={() => requestMutation.mutate()}
                  disabled={requestMutation.isPending}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md text-xs font-semibold"
                >
                  {requestMutation.isPending ? 'Submitting Request...' : (
                    <><Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-300" /> Submit Request to Admin</>
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default RequestCertificateModal;
