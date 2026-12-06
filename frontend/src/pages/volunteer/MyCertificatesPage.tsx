/**
 * ============================================================================
 * Source File: frontend/src/pages/volunteer/MyCertificatesPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Dedicated volunteer credentials gallery for viewing, claiming, 
 *              and downloading official certificates.
 * ============================================================================
 */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/utils/api';
import { Card, CardContent } from '@/components/Card';
import { Button } from '@/components/Button';
import { Award, Clock, Calendar, Share2, Sparkles, ShieldCheck } from 'lucide-react';
import { format } from 'date-fns';
import { Link, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import CertificateDocument from '@/components/CertificateDocument';
import RequestCertificateModal from '@/components/RequestCertificateModal';

export default function MyCertificatesPage() {
  const { user } = useAuthStore();
  const [selectedCert, setSelectedCert] = useState<any>(null);
  const [requestingActivity, setRequestingActivity] = useState<any>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!user) return <Navigate to="/login" />;

  const { data: certificates, isLoading: loadingCerts } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: async () => (await api.get('/certificates/my-certificates')).data
  });
  const { data: registrations } = useQuery({
    queryKey: ['my-registrations'],
    queryFn: async () => (await api.get('/registrations/my-registrations')).data
  });

  const issuedCerts = certificates?.filter((c: any) => c.status === 'ISSUED') || [];
  const pendingCerts = certificates?.filter((c: any) => c.status === 'PENDING') || [];
  const totalHours = issuedCerts.reduce((acc: number, c: any) => acc + (c.hours || 0), 0) || 0;
  const eligibleActivities = registrations?.filter((r: any) => {
    const hasCert = certificates?.some((c: any) => c.activityId === r.activityId);
    return (r.status === 'COMPLETED' || r.status === 'APPROVED' || r.activity?.status === 'COMPLETED') && !hasCert;
  }) || [];

  const handleCopyLink = (certId: string) => {
    navigator.clipboard.writeText(`${window.location.origin}/verify/${certId}`);
    setCopiedId(certId);
    setTimeout(() => setCopiedId(null), 2500);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 pb-6 border-b">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-semibold mb-2">
            <Award className="w-3.5 h-3.5" /><span>Credentials & Recognition</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">My Certificates</h1>
          <p className="text-sm text-muted-foreground mt-1">Official verified recognition issued by administrators for your service.</p>
        </div>
        <div className="flex items-center gap-4 glass-card p-4 rounded-xl border border-white/50 dark:border-white/10 shadow-sm backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center font-bold"><Award className="w-5 h-5" /></div>
            <div>
              <div className="text-xl font-bold">{issuedCerts.length}</div>
              <div className="text-xs text-muted-foreground font-medium">Issued Certificates</div>
            </div>
          </div>
          <div className="h-8 w-[1px] bg-border" />
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500/10 text-amber-600 flex items-center justify-center font-bold"><Clock className="w-5 h-5" /></div>
            <div>
              <div className="text-xl font-bold">{totalHours > 0 ? `${totalHours.toFixed(1)} hrs` : '0.0 hrs'}</div>
              <div className="text-xs text-muted-foreground font-medium">Verified Service</div>
            </div>
          </div>
        </div>
      </div>

      {pendingCerts.length > 0 && (
        <div className="mb-6 p-4 rounded-2xl glass-card border border-amber-500/30 bg-amber-500/5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Clock className="w-5 h-5 text-amber-500" />
            <div>
              <p className="text-sm font-bold text-foreground">You have {pendingCerts.length} certificate request(s) awaiting administrator issuance.</p>
              <p className="text-xs text-muted-foreground">The administrator reviews your completed service before officially issuing the certificate.</p>
            </div>
          </div>
        </div>
      )}

      {eligibleActivities.length > 0 && (
        <div className="mb-8 p-5 bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-emerald-500/10 backdrop-blur-xl border border-emerald-500/40 rounded-2xl flex items-center justify-between flex-wrap gap-4 shadow-lg shadow-emerald-500/5">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-md"><Sparkles className="w-5 h-5 text-amber-300" /></div>
            <div>
              <h3 className="text-base font-bold">You have {eligibleActivities.length} completed activity ready for certification!</h3>
              <p className="text-xs text-muted-foreground">Submit a certificate request to the administrator with exact verified time or general recognition.</p>
            </div>
          </div>
          <div className="flex gap-2">
            {eligibleActivities.map((reg: any) => (
              <Button key={reg.id} size="sm" onClick={() => setRequestingActivity(reg.activity)} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs shadow-sm">
                <Award className="w-3.5 h-3.5 mr-1.5" /> Request for "{reg.activity.title.substring(0, 24)}..."
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-foreground">Verified Credentials</h2>
          <Link to="/verify"><Button variant="outline" size="sm" className="text-xs glass-card border-white/50"><ShieldCheck className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> Public Registry Verification</Button></Link>
        </div>

        {loadingCerts ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{[1, 2, 3].map((n) => <div key={n} className="h-64 rounded-2xl bg-white/40 dark:bg-slate-900/40 backdrop-blur-md animate-pulse border" />)}</div>
        ) : certificates?.length === 0 ? (
          <Card className="border-dashed py-16 text-center glass-card">
            <CardContent className="space-y-4">
              <div className="w-16 h-16 bg-muted/60 rounded-full flex items-center justify-center mx-auto text-muted-foreground"><Award className="w-8 h-8" /></div>
              <div><h3 className="text-lg font-bold">No Certificates Yet</h3><p className="text-sm text-muted-foreground mt-1">Participate in community service activities to request certificates here.</p></div>
              <Link to="/activities"><Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Explore Upcoming Activities</Button></Link>
            </CardContent>
          </Card>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {certificates?.map((cert: any) => {
              const hasHours = typeof cert.hours === 'number' && cert.hours > 0;
              const isIssued = cert.status === 'ISSUED';

              return (
                <div key={cert.id} className="clay-card rounded-2xl overflow-hidden hover:border-emerald-500/50 hover:shadow-xl hover:shadow-emerald-500/10 transition-all duration-300 flex flex-col group">
                  <div className="bg-gradient-to-br from-[#133e2f] via-[#0d2e23] to-[#071913] p-5 text-white relative overflow-hidden">
                    <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-emerald-500/10 blur-xl pointer-events-none" />
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase font-bold tracking-widest text-[#ecd79b] flex items-center gap-1">
                        <Award className="w-3.5 h-3.5" /> {isIssued ? 'ServeSphere Verified' : 'Awaiting Issue'}
                      </span>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${hasHours ? 'bg-amber-400/20 text-amber-300 border border-amber-400/30' : 'bg-white/15 text-slate-200 border border-white/20'}`}>
                        {hasHours ? `${cert.hours} hrs` : 'No Time'}
                      </span>
                    </div>
                    <h3 className="font-cinzel text-lg font-bold text-[#fdfbf7] line-clamp-2 leading-snug group-hover:text-amber-300 transition-colors">{cert.activityTitle || cert.activity?.title}</h3>
                    <div className="text-[11px] text-emerald-200/80 mt-2 font-mono">ID: {cert.certificateId}</div>
                  </div>
                  <div className="p-4 flex-1 space-y-3 text-xs text-muted-foreground">
                    <div className="flex items-center justify-between pt-1">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-primary" />
                        {isIssued ? `Issued ${format(new Date(cert.issueDate), 'MMM d, yyyy')}` : `Requested ${format(new Date(cert.createdAt), 'MMM d, yyyy')}`}
                      </span>
                      <span className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
                        isIssued ? 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50' : 'text-amber-600 bg-amber-50 dark:bg-amber-950/50'
                      }`}>
                        {isIssued ? 'ISSUED' : 'PENDING ADMIN'}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[11px]">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <span>{hasHours ? `Certified for ${cert.hours} verified service hours` : 'Certified for active participation (general)'}</span>
                    </div>
                    {cert.notes && <p className="line-clamp-2 italic text-slate-600 dark:text-slate-400">"{cert.notes}"</p>}
                  </div>
                  <div className="p-4 pt-0 flex gap-2 border-t border-slate-200/50 dark:border-slate-800/50 mt-auto bg-muted/10">
                    {isIssued ? (
                      <>
                        <Button
                          id={`view-cert-${cert.certificateId}`}
                          size="sm"
                          className="flex-1 text-xs bg-emerald-700 hover:bg-emerald-800 text-white shadow-sm"
                          onClick={() => setSelectedCert(cert)}
                        >
                          <Award className="w-3.5 h-3.5 mr-1" /> View / Print
                        </Button>
                        <Link to={`/certificates/${cert.certificateId}`}>
                          <Button variant="outline" size="sm" className="text-xs px-2.5 glass-card" title="Open full page">
                            Full View
                          </Button>
                        </Link>
                        <Button variant="outline" size="sm" onClick={() => handleCopyLink(cert.certificateId)} className="text-xs px-2.5 glass-card" title="Copy verification link">
                          <Share2 className="w-3.5 h-3.5" />{copiedId === cert.certificateId ? ' Copied!' : ''}
                        </Button>
                      </>
                    ) : (
                      <div className="w-full py-2 flex items-center justify-center gap-1.5 text-center text-xs text-amber-700 dark:text-amber-300 font-medium bg-amber-500/10 rounded-lg">
                        <Clock className="w-3.5 h-3.5 inline-block" /> Awaiting Admin Issuance
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selectedCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-5xl my-auto animate-in fade-in zoom-in-95">
            <CertificateDocument certificate={selectedCert} onClose={() => setSelectedCert(null)} showActions={true} />
          </div>
        </div>
      )}

      {requestingActivity && (
        <RequestCertificateModal
          activity={requestingActivity}
          onClose={() => setRequestingActivity(null)}
          onSuccess={(cert) => {
            if (cert?.status === 'ISSUED') {
              setSelectedCert(cert);
            }
          }}
        />
      )}
    </div>
  );
}
