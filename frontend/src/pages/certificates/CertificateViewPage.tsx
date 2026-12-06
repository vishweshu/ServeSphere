/**
 * ============================================================================
 * Source File: frontend/src/pages/certificates/CertificateViewPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Standalone certificate page for displaying, sharing, and printing 
 *              verified volunteer credentials.
 * ============================================================================
 */

import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/utils/api';
import CertificateDocument from '@/components/CertificateDocument';
import { Button } from '@/components/Button';
import { ArrowLeft, Loader2, AlertCircle, Award, Clock } from 'lucide-react';

export default function CertificateViewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: certData, isLoading, isError } = useQuery({
    queryKey: ['certificate', id],
    queryFn: async () => {
      try {
        const res = await api.get(`/certificates/${id}`);
        return res.data;
      } catch (err: any) {
        // Fallback to public verification endpoint if unauthenticated
        const publicRes = await api.get(`/certificates/verify/${id}`);
        if (publicRes.data?.valid) {
          return publicRes.data.certificate;
        }
        throw err;
      }
    },
    enabled: !!id
  });

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
        <p className="text-muted-foreground font-medium text-sm">Rendering official certificate...</p>
      </div>
    );
  }

  if (isError || !certData) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-lg text-center">
        <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mx-auto mb-4">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Certificate Not Found</h2>
        <p className="text-sm text-muted-foreground mt-2 mb-6">
          The requested certificate identifier is invalid or has been revoked.
        </p>
        <Link to="/dashboard">
          <Button>Return to Dashboard</Button>
        </Link>
      </div>
    );
  }

  if (certData.status === 'PENDING') {
    return (
      <div className="container mx-auto px-4 py-16 max-w-lg text-center">
        <div className="w-16 h-16 bg-amber-500/15 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-amber-500/30">
          <Clock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-foreground">Awaiting Administrator Issuance</h2>
        <p className="text-sm text-muted-foreground mt-2 mb-6 leading-relaxed">
          This certificate request for <strong className="text-foreground">"{certData.activityTitle || certData.activity?.title}"</strong> has been submitted and is currently pending administrator review. It will become viewable and printable once an administrator officially approves and issues it.
        </p>
        <Link to="/my-certificates">
          <Button className="bg-emerald-600 hover:bg-emerald-700 text-white">Back to My Certificates</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="no-print mb-6 flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="-ml-3 text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back
        </Button>
        <div className="flex items-center space-x-2 text-xs text-muted-foreground">
          <Award className="w-4 h-4 text-emerald-600" />
          <span>Verified Credential View</span>
        </div>
      </div>

      <CertificateDocument
        certificate={certData}
        showActions={true}
      />
    </div>
  );
}
