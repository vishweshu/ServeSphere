/**
 * ============================================================================
 * Source File: frontend/src/pages/certificates/PublicVerifyPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Public credential authentication portal for employers, universities, 
 *              and organizers to verify certificate authenticity.
 * ============================================================================
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/utils/api';
import { Card, CardContent } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { ShieldCheck, Search, CheckCircle2, XCircle, Calendar, Clock, Building, User, Award, ArrowRight, Lock } from 'lucide-react';
import { format } from 'date-fns';

export default function PublicVerifyPage() {
  const { certificateId: paramCertId } = useParams<{ certificateId?: string }>();
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState(paramCertId || '');
  const [queryCertId, setQueryCertId] = useState(paramCertId || '');

  useEffect(() => {
    if (paramCertId) { setSearchInput(paramCertId); setQueryCertId(paramCertId); }
  }, [paramCertId]);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['verify-certificate', queryCertId],
    queryFn: async () => queryCertId.trim() ? (await api.get(`/certificates/verify/${queryCertId.trim()}`)).data : null,
    enabled: !!queryCertId.trim(),
    retry: false
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) { setQueryCertId(searchInput.trim()); navigate(`/verify/${searchInput.trim()}`); }
  };

  const cert = data?.certificate;

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-semibold">
          <ShieldCheck className="w-4 h-4" /><span>Official Verification Registry</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">Verify Volunteer Credential</h1>
        <p className="text-sm sm:text-base text-muted-foreground">Authenticate certificates issued by the ServeSphere Community Service platform.</p>

        <form onSubmit={handleSearch} className="flex gap-2 max-w-md mx-auto pt-4">
          <div className="relative flex-1">
            <Input type="text" placeholder="e.g. CERT-2026-HC982A" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} className="pl-9 text-sm h-11 font-mono uppercase" />
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-3.5" />
          </div>
          <Button type="submit" className="h-11 px-6 bg-emerald-600 hover:bg-emerald-700 text-white font-medium">Verify</Button>
        </form>
      </div>

      {isLoading && <div className="text-center py-12 text-sm text-muted-foreground"><div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />Querying credential registry...</div>}

      {isError && (
        <Card className="border-destructive/30 bg-destructive/5 max-w-2xl mx-auto shadow-sm glass-card">
          <CardContent className="p-8 text-center space-y-4">
            <div className="w-14 h-14 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mx-auto"><XCircle className="w-8 h-8" /></div>
            <div>
              <h3 className="text-lg font-bold text-destructive">Credential Not Found</h3>
              <p className="text-sm text-muted-foreground mt-1">No verified certificate matches <span className="font-mono font-bold text-foreground">"{queryCertId}"</span>.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {data?.valid && cert && (
        <Card className="border-emerald-500/30 glass-card max-w-2xl mx-auto shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 backdrop-blur-xl bg-white/80 dark:bg-slate-900/80">
          <div className="bg-gradient-to-r from-emerald-600 via-teal-700 to-emerald-800 p-6 text-white flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center border border-white/30 backdrop-blur-md"><CheckCircle2 className="w-7 h-7 text-white" /></div>
              <div><span className="text-[11px] font-bold tracking-widest uppercase text-emerald-200 block">AUTHENTIC CREDENTIAL VERIFIED</span><h2 className="text-xl font-bold">ServeSphere Official Certificate</h2></div>
            </div>
            <span className="hidden sm:inline-block px-3 py-1 rounded-full text-xs font-bold bg-white text-emerald-800 shadow-sm">VALID & ISSUED</span>
          </div>

          <CardContent className="p-6 sm:p-8 space-y-6">
            <div className="grid sm:grid-cols-2 gap-6 p-4 rounded-xl bg-muted/30 border border-white/40 dark:border-white/10 glass-card">
              <div>
                <span className="text-xs text-muted-foreground uppercase flex items-center gap-1.5 font-semibold mb-1"><User className="w-3.5 h-3.5 text-primary" /> Awarded To</span>
                <p className="text-lg font-bold">{cert.recipientName}</p><p className="text-xs text-muted-foreground font-mono">ID: {cert.certificateId}</p>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase flex items-center gap-1.5 font-semibold mb-1"><Award className="w-3.5 h-3.5 text-primary" /> Activity</span>
                <p className="text-lg font-bold leading-snug">{cert.activityTitle}</p>
                {cert.category && <span className="text-xs text-emerald-600 font-medium">{cert.category}</span>}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm">
              <div className="p-3 bg-white/50 dark:bg-slate-800/50 border rounded-lg glass-card">
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Clock className="w-3 h-3 text-primary" /> Credential Time</span>
                <p className="text-base font-bold mt-1 text-emerald-600 dark:text-emerald-400">
                  {cert.hours && cert.hours > 0 ? `${cert.hours} Hours` : 'General (No Hours)'}
                </p>
              </div>
              <div className="p-3 bg-white/50 dark:bg-slate-800/50 border rounded-lg glass-card">
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3 text-primary" /> Issue Date</span>
                <p className="text-base font-bold mt-1">{cert.issueDate ? format(new Date(cert.issueDate), 'MMM d, yyyy') : 'Recent'}</p>
              </div>
              <div className="p-3 bg-white/50 dark:bg-slate-800/50 border rounded-lg col-span-2 sm:col-span-1 glass-card">
                <span className="text-xs text-muted-foreground flex items-center gap-1"><Building className="w-3 h-3 text-primary" /> Issuing Entity</span>
                <p className="text-sm font-semibold mt-1 truncate">{cert.organization || 'ServeSphere'}</p>
              </div>
            </div>

            <div className="pt-4 border-t flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center space-x-2 text-xs text-muted-foreground"><Lock className="w-3.5 h-3.5 text-emerald-600" /><span>Digitally signed and cryptographically stored.</span></div>
              <Link to={`/certificates/${cert.certificateId}`}><Button className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs h-9 shadow-sm">View Full Certificate <ArrowRight className="w-3.5 h-3.5 ml-1.5" /></Button></Link>
            </div>
          </CardContent>
        </Card>
      )}

      {!queryCertId && (
        <div className="mt-12 grid sm:grid-cols-3 gap-6 text-center">
          <div className="p-5 rounded-2xl border border-white/50 dark:border-white/10 glass-card"><ShieldCheck className="w-6 h-6 text-primary mx-auto mb-2" /><h3 className="text-sm font-bold">Anti-Fraud Protection</h3><p className="text-xs text-muted-foreground mt-1">Unique alphanumeric identifier registered in our live registry.</p></div>
          <div className="p-5 rounded-2xl border border-white/50 dark:border-white/10 glass-card"><Clock className="w-6 h-6 text-primary mx-auto mb-2" /><h3 className="text-sm font-bold">Exact Hours Or General</h3><p className="text-xs text-muted-foreground mt-1">Displays exact recorded shift time or clean general service recognition.</p></div>
          <div className="p-5 rounded-2xl border border-white/50 dark:border-white/10 glass-card"><Building className="w-6 h-6 text-primary mx-auto mb-2" /><h3 className="text-sm font-bold">Employer Ready</h3><p className="text-xs text-muted-foreground mt-1">Share direct verification links for university and job applications.</p></div>
        </div>
      )}
    </div>
  );
}
