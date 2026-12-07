/**
 * ============================================================================
 * Source File: frontend/src/components/CertificateDocument.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Official printable and scannable certificate document component 
 *              with dynamic QR code and gold seal styling.
 * ============================================================================
 */

import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Share2, Check, Award, ShieldCheck, Clock, EyeOff } from 'lucide-react';
import { Button } from './Button';
import { format } from 'date-fns';

export interface CertificateData {
  id?: string;
  certificateId: string;
  recipientName: string;
  activityTitle: string;
  category?: string;
  location?: string;
  hours?: number | null;
  issueDate: string | Date;
  status?: string;
  organizer?: string;
  organization?: string;
  user?: { name: string; email: string };
  activity?: { title: string; category?: string; organizer?: { name: string; organization?: string } };
}

interface Props {
  certificate: CertificateData;
  onClose?: () => void;
  showActions?: boolean;
}

export const CertificateDocument: React.FC<Props> = ({ certificate, onClose, showActions = true }) => {
  const [copied, setCopied] = useState(false);
  const name = certificate.recipientName || certificate.user?.name || 'Dedicated Volunteer';
  const title = certificate.activityTitle || certificate.activity?.title || 'Community Service Initiative';

  // Exact hours or no time handling - NEVER hardcode 4 hours!
  const rawHours = certificate.hours !== undefined && certificate.hours !== null ? Number(certificate.hours) : null;
  const hasRecordedHours = rawHours !== null && rawHours > 0;
  const [displayHoursToggle, setDisplayHoursToggle] = useState<boolean>(hasRecordedHours);

  const formattedHours = rawHours !== null && rawHours > 0 
    ? (Number.isInteger(rawHours) ? rawHours.toString() : rawHours.toFixed(1)) 
    : null;

  const dateStr = format(new Date(certificate.issueDate || new Date()), 'MMMM d, yyyy');
  const org = certificate.organization || certificate.activity?.organizer?.organization || 'ServeSphere Global Initiative';
  const organizer = certificate.organizer || certificate.activity?.organizer?.name || 'Director of Volunteer Engagement';
  const verifyUrl = `${window.location.origin}/verify/${certificate.certificateId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(verifyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="flex flex-col items-center w-full max-w-5xl mx-auto my-4">
      {showActions && (
        <div className="no-print flex flex-wrap items-center justify-between w-full mb-6 p-4 glass-card border border-white/60 dark:border-white/10 rounded-2xl shadow-lg backdrop-blur-xl gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 shadow-xs">
              <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Official Verified Credential
            </span>
            <span className="text-xs text-muted-foreground hidden sm:inline">
              ID: <span className="font-mono font-bold text-foreground">{certificate.certificateId}</span>
            </span>

            {/* Exact vs No Time indicator and toggle */}
            {hasRecordedHours ? (
              <button
                type="button"
                onClick={() => setDisplayHoursToggle(!displayHoursToggle)}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                  displayHoursToggle 
                    ? 'bg-primary/10 text-primary border-primary/30 hover:bg-primary/15' 
                    : 'bg-muted/80 text-muted-foreground border-border hover:bg-muted'
                }`}
                title="Click to toggle time citation on certificate"
              >
                {displayHoursToggle ? (
                  <><Clock className="w-3 h-3 text-primary" /> Exact Hours: <strong>{formattedHours} hrs</strong></>
                ) : (
                  <><EyeOff className="w-3 h-3" /> Time Hidden (General Certificate)</>
                )}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-muted/60 text-muted-foreground border border-border">
                Standard Certificate (No time specified)
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={copyLink} className="text-xs h-9 glass-panel">
              {copied ? <><Check className="w-3.5 h-3.5 mr-1.5 text-emerald-600" /> Copied Link</> : <><Share2 className="w-3.5 h-3.5 mr-1.5" /> Share / Copy Link</>}
            </Button>
            <Button size="sm" onClick={() => window.print()} className="text-xs h-9 bg-emerald-700 hover:bg-emerald-800 text-white shadow-md">
              <Printer className="w-3.5 h-3.5 mr-1.5" /> Print / Save as PDF
            </Button>
            {onClose && <Button variant="ghost" size="sm" onClick={onClose} className="text-xs h-9">Close</Button>}
          </div>
        </div>
      )}

      {/* CERTIFICATE DOCUMENT CONTAINER */}
      <div className="printable-certificate w-full bg-[#fdfbf7] text-slate-900 rounded-2xl shadow-2xl p-3 sm:p-12 relative overflow-hidden border-[6px] sm:border-[12px] border-[#133e2f] select-none">
        <div className="border-[2px] border-[#c5a059] p-4 sm:p-8 rounded-lg relative h-full flex flex-col justify-between min-h-[420px] sm:min-h-[580px] bg-[radial-gradient(#eeddb6_1px,transparent_1px)] [background-size:16px_16px]">
          
          {/* Corner Flourishes */}
          <div className="absolute top-2 left-2 w-8 h-8 border-t-2 border-l-2 border-[#c5a059]" />
          <div className="absolute top-2 right-2 w-8 h-8 border-t-2 border-r-2 border-[#c5a059]" />
          <div className="absolute bottom-2 left-2 w-8 h-8 border-b-2 border-l-2 border-[#c5a059]" />
          <div className="absolute bottom-2 right-2 w-8 h-8 border-b-2 border-r-2 border-[#c5a059]" />

          {/* Header */}
          <div className="text-center pt-2">
            <div className="flex items-center justify-center space-x-2 mb-3">
              <div className="h-[2px] w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#c5a059]" />
              <div className="flex items-center space-x-2 px-3 py-1 bg-[#133e2f] text-[#ecd79b] rounded-full text-xs font-semibold tracking-widest uppercase">
                <Award className="w-4 h-4 text-[#ecd79b]" /><span>ServeSphere Accreditation</span>
              </div>
              <div className="h-[2px] w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#c5a059]" />
            </div>
            <h1 className="font-cinzel text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-wider text-[#133e2f] uppercase mb-1">Certificate of Completion</h1>
            <p className="text-xs sm:text-sm font-cinzel text-[#8c6d31] tracking-[0.25em] uppercase font-semibold">And Exemplary Community Service Recognition</p>
          </div>

          {/* Body */}
          <div className="text-center my-6 sm:my-8 space-y-3">
            <p className="text-xs sm:text-sm uppercase tracking-widest text-slate-500 font-medium">This is proudly presented to</p>
            <div className="relative inline-block">
              <h2 className="font-serif-cert text-3xl sm:text-5xl lg:text-6xl font-bold text-[#133e2f] italic px-4 py-1">{name}</h2>
              <div className="h-[2px] bg-gradient-to-r from-transparent via-[#c5a059] to-transparent w-full mt-1" />
            </div>
            <p className="text-xs sm:text-base max-w-2xl mx-auto text-slate-700 leading-relaxed font-sans px-4 pt-2">
              in recognition of active civic participation, leadership, and{' '}
              {displayHoursToggle && formattedHours ? (
                <>
                  dedicating{' '}
                  <span className="font-bold text-[#133e2f] bg-[#e7f0eb] px-2.5 py-0.5 rounded-full border border-emerald-300 shadow-2xs">
                    {formattedHours} {formattedHours === '1' ? 'Verified Hour' : 'Verified Hours'}
                  </span>{' '}
                  of meritorious community service towards
                </>
              ) : (
                <>exemplary dedication of meritorious community service towards</>
              )}
            </p>
            <div className="pt-2">
              <h3 className="font-cinzel text-lg sm:text-2xl font-bold text-[#1a4a39] uppercase tracking-wide">"{title}"</h3>
              {certificate.activity?.category && <span className="inline-block mt-1 text-xs font-medium text-slate-600 uppercase tracking-wider">Category: {certificate.activity.category}</span>}
            </div>
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-[#dfcb9e]/70 grid grid-cols-1 sm:grid-cols-3 items-center sm:items-end gap-4 sm:gap-6">
            <div className="text-center sm:text-left space-y-1">
              <div className="font-mono text-[10px] sm:text-xs text-slate-600"><span className="text-slate-400 block">ISSUE DATE</span><span className="font-bold text-slate-800">{dateStr}</span></div>
              <div className="font-mono text-[10px] sm:text-xs text-slate-600"><span className="text-slate-400 block">CREDENTIAL ID</span><span className="font-bold text-[#133e2f]">{certificate.certificateId}</span></div>
            </div>

            <div className="flex flex-col items-center justify-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-br from-[#d4af37] via-[#f3e5ab] to-[#aa7c11] shadow-lg flex items-center justify-center p-1 border-2 border-[#8c6d31]">
                <div className="w-full h-full rounded-full border border-dashed border-[#574113] flex flex-col items-center justify-center text-center p-1">
                  <ShieldCheck className="w-5 h-5 sm:w-6 sm:h-6 text-[#42310b]" />
                  <span className="font-cinzel text-[7px] sm:text-[8px] font-bold text-[#42310b] tracking-tighter uppercase leading-tight">SEAL OF EXCELLENCE</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center sm:items-end text-center sm:text-right space-y-1">
              <div className="flex items-center space-x-2">
                <div className="bg-white p-1 rounded border border-slate-200 shadow-sm"><QRCodeSVG value={verifyUrl} size={46} level="M" fgColor="#133e2f" /></div>
                <div className="text-left sm:text-right">
                  <div className="font-serif-cert italic text-sm sm:text-base text-[#133e2f] font-bold border-b border-slate-400 pb-0.5">{organizer}</div>
                  <div className="text-[9px] sm:text-[11px] text-slate-500 font-medium">{org}</div>
                </div>
              </div>
              <p className="text-[8px] sm:text-[9px] text-slate-400 font-mono">Scan QR to verify live authenticity</p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default CertificateDocument;
