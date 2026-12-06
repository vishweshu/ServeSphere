/**
 * ============================================================================
 * Source File: frontend/src/pages/admin/AdminCertificatesPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Admin Certificate Management view for reviewing, approving, 
 *              and direct-issuing verified credentials.
 * ============================================================================
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';
import { Card, CardContent } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useAuthStore } from '@/store/authStore';
import { Navigate } from 'react-router-dom';
import { Award, Check, X, Plus, Clock, ShieldCheck, Eye, Search, CheckCircle2, AlertCircle } from 'lucide-react';
import CertificateDocument from '@/components/CertificateDocument';

export default function AdminCertificatesPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ISSUED' | 'PENDING' | 'REJECTED'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCert, setSelectedCert] = useState<any>(null);
  const [isDirectIssuing, setIsDirectIssuing] = useState(false);
  const [directForm, setDirectForm] = useState({ userId: '', activityId: '', hours: 2.0, noTime: false, notes: 'Meritorious volunteer service.' });
  const [directError, setDirectError] = useState('');

  if (user?.role !== 'ADMIN') return <Navigate to="/dashboard" />;

  const { data: certificates, isLoading: loadingCerts } = useQuery({
    queryKey: ['admin-certificates'],
    queryFn: async () => (await api.get('/certificates/admin/all')).data
  });
  const { data: activities } = useQuery({
    queryKey: ['admin-activities'],
    queryFn: async () => (await api.get('/activities')).data
  });
  const { data: registrations } = useQuery({
    queryKey: ['admin-registrations'],
    queryFn: async () => (await api.get('/registrations')).data
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => (await api.put(`/certificates/admin/${id}/status`, { status })).data,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['admin-certificates'] })
  });

  const directMutation = useMutation({
    mutationFn: async () => {
      setDirectError('');
      return (await api.post('/certificates/admin/direct-issue', {
        ...directForm,
        hours: directForm.noTime ? 0 : Number(directForm.hours)
      })).data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin-certificates'] });
      setIsDirectIssuing(false);
      setSelectedCert(data.certificate);
    },
    onError: (err: any) => setDirectError(err.response?.data?.error || 'Failed to issue certificate')
  });

  const filtered = certificates?.filter((c: any) => {
    const matchStat = filterStatus === 'ALL' || c.status === filterStatus;
    const term = searchTerm.toLowerCase();
    const matchSearch = !term || (c.recipientName || c.user?.name)?.toLowerCase().includes(term) ||
      (c.activityTitle || c.activity?.title)?.toLowerCase().includes(term) ||
      c.certificateId?.toLowerCase().includes(term);
    return matchStat && matchSearch;
  }) || [];

  const totalIssued = certificates?.filter((c: any) => c.status === 'ISSUED').length || 0;
  const totalPending = certificates?.filter((c: any) => c.status === 'PENDING').length || 0;
  const totalHours = certificates?.reduce((acc: number, c: any) => c.status === 'ISSUED' ? acc + (c.hours || 0) : acc, 0) || 0;
  const volunteers = Array.from(new Map(registrations?.map((r: any) => [r.user.id, r.user])).values()) as any[];

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Official Credential Registry</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground">Certificate Management</h1>
          <p className="text-sm text-muted-foreground mt-1">Review volunteer completion requests and manage credentials with exact hours or general citations.</p>
        </div>
        <Button onClick={() => setIsDirectIssuing(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
          <Plus className="w-4 h-4 mr-2" /> Direct Issue Certificate
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        <div className="glass-card p-5 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Issued Certificates</span>
            <Award className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="text-3xl font-extrabold text-foreground">{totalIssued}</div>
          <p className="text-xs text-muted-foreground">Verified credentials</p>
        </div>

        <div className="glass-card p-5 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Requests</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-foreground">{totalPending}</div>
          <p className="text-xs text-muted-foreground">Awaiting review</p>
        </div>

        <div className="glass-card p-5 rounded-2xl shadow-sm space-y-2">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Service Hours</span>
            <CheckCircle2 className="h-4 w-4 text-primary" />
          </div>
          <div className="text-3xl font-extrabold text-foreground">{totalHours.toFixed(1)} hrs</div>
          <p className="text-xs text-muted-foreground">Recognized impact</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
        <div className="flex space-x-2">
          {(['ALL', 'ISSUED', 'PENDING', 'REJECTED'] as const).map((s) => (
            <Button key={s} variant={filterStatus === s ? 'default' : 'outline'} size="sm" onClick={() => setFilterStatus(s)} className="text-xs">{s}</Button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Input placeholder="Search by volunteer, activity, ID..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-8 text-xs h-9 glass-input" />
          <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-3" />
        </div>
      </div>

      <Card className="glass-card shadow-md rounded-3xl overflow-hidden">
        <CardContent className="p-0 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-muted-foreground uppercase bg-muted/40 border-b">
              <tr>
                <th className="px-6 py-4">Volunteer</th><th className="px-6 py-4">Activity</th><th className="px-6 py-4">Hours</th>
                <th className="px-6 py-4">Certificate ID</th><th className="px-6 py-4">Status</th><th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loadingCerts ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Loading certificates...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No certificates found.</td></tr>
              ) : (
                filtered.map((cert: any) => (
                  <tr key={cert.id} className="border-b hover:bg-muted/30">
                    <td className="px-6 py-4"><div className="font-semibold">{cert.recipientName || cert.user?.name}</div><div className="text-xs text-muted-foreground">{cert.user?.email}</div></td>
                    <td className="px-6 py-4"><div className="font-medium">{cert.activityTitle || cert.activity?.title}</div><span className="text-[11px] text-muted-foreground">{cert.activity?.category}</span></td>
                    <td className="px-6 py-4 font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {cert.hours > 0 ? `${cert.hours} hrs` : <span className="text-muted-foreground text-xs italic font-normal">No time</span>}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">{cert.certificateId}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${cert.status === 'ISSUED' ? 'bg-emerald-500/10 text-emerald-600' : cert.status === 'PENDING' ? 'bg-amber-500/10 text-amber-600' : 'bg-destructive/10 text-destructive'}`}>
                        {cert.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {cert.status === 'PENDING' && (
                        <>
                          <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white h-8" onClick={() => updateMutation.mutate({ id: cert.id, status: 'ISSUED' })}>
                            <Check className="w-3.5 h-3.5 mr-1" /> Approve
                          </Button>
                          <Button variant="outline" size="sm" className="text-xs text-destructive hover:bg-destructive/10 h-8" onClick={() => updateMutation.mutate({ id: cert.id, status: 'REJECTED' })}>
                            <X className="w-3.5 h-3.5 mr-1" /> Reject
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="sm" className="text-xs h-8" onClick={() => setSelectedCert(cert)}>
                        <Eye className="w-3.5 h-3.5 mr-1" /> View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {selectedCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-5xl my-auto animate-in fade-in zoom-in-95">
            <CertificateDocument certificate={selectedCert} onClose={() => setSelectedCert(null)} showActions={true} />
          </div>
        </div>
      )}

      {/* Direct Issue Modal with Exact Time or No Time Toggle */}
      {isDirectIssuing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="glass-modal w-full max-w-lg rounded-3xl shadow-2xl border border-white/60 dark:border-white/10 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-700 to-teal-900 p-6 text-white flex justify-between items-center">
              <div>
                <h3 className="text-xl font-bold">Direct Issue Certificate</h3>
                <p className="text-xs text-emerald-100">Award official recognition to a volunteer</p>
              </div>
              <button onClick={() => setIsDirectIssuing(false)} className="text-white/80 hover:text-white p-1 rounded-full"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); directMutation.mutate(); }} className="p-6 space-y-4">
              {directError && <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-xs text-destructive flex items-center gap-2"><AlertCircle className="w-4 h-4" /><span>{directError}</span></div>}
              
              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-foreground">Select Volunteer *</label>
                <select required value={directForm.userId} onChange={(e) => setDirectForm({ ...directForm, userId: e.target.value })} className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground px-3 py-2.5 shadow-2xs">
                  <option value="">-- Choose Volunteer --</option>
                  {volunteers.map((v) => <option key={v.id} value={v.id}>{v.name} ({v.email})</option>)}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-foreground">Select Activity *</label>
                <select required value={directForm.activityId} onChange={(e) => setDirectForm({ ...directForm, activityId: e.target.value })} className="w-full text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground px-3 py-2.5 shadow-2xs">
                  <option value="">-- Choose Activity --</option>
                  {activities?.map((a: any) => <option key={a.id} value={a.id}>{a.title} ({a.status})</option>)}
                </select>
              </div>

              {/* Exact Hours vs No Time Choice */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-foreground">Verified Service Hours</label>
                  <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={directForm.noTime}
                      onChange={(e) => setDirectForm({ ...directForm, noTime: e.target.checked })}
                      className="rounded border-input"
                    />
                    <span>Issue without hours (no time)</span>
                  </label>
                </div>
                {!directForm.noTime && (
                  <Input
                    type="number"
                    step="0.1"
                    min="0.1"
                    required={!directForm.noTime}
                    value={directForm.hours}
                    onChange={(e) => setDirectForm({ ...directForm, hours: parseFloat(e.target.value) || 0 })}
                    className="text-xs h-10 glass-input font-bold"
                    placeholder="e.g. 2.5"
                  />
                )}
                {directForm.noTime && (
                  <p className="text-[11px] text-muted-foreground italic bg-muted/40 p-2 rounded-lg">
                    This certificate will be issued as general recognition without hours citation.
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-foreground">Citation Note</label>
                <textarea rows={2} value={directForm.notes} onChange={(e) => setDirectForm({ ...directForm, notes: e.target.value })} className="w-full text-xs rounded-xl border border-input bg-card/60 px-3 py-2" />
              </div>

              <div className="pt-4 flex justify-end gap-2 border-t">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsDirectIssuing(false)} className="text-xs">Cancel</Button>
                <Button type="submit" size="sm" disabled={directMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-xs">
                  {directMutation.isPending ? 'Issuing...' : 'Generate & Issue'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
