/**
 * ============================================================================
 * Source File: frontend/src/pages/admin/AdminRegistrationsPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Admin interface for volunteer registration approvals, completion 
 *              tracking, and certificate issuance.
 * ============================================================================
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';
import { Card, CardContent } from '@/components/Card';
import { Button } from '@/components/Button';
import { useAuthStore } from '@/store/authStore';
import { Navigate, Link } from 'react-router-dom';
import { Check, X, Award, CheckCircle2, Eye } from 'lucide-react';
import CertificateDocument from '@/components/CertificateDocument';

export default function AdminRegistrationsPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [selectedCert, setSelectedCert] = useState<any>(null);

  if (user?.role !== 'ADMIN') return <Navigate to="/dashboard" />;

  const { data: registrations, isLoading } = useQuery({
    queryKey: ['admin-registrations'],
    queryFn: async () => {
      const res = await api.get('/registrations');
      return res.data;
    }
  });

  const { data: certificates } = useQuery({
    queryKey: ['admin-certificates'],
    queryFn: async () => {
      const res = await api.get('/certificates/admin/all');
      return res.data;
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const res = await api.put(`/registrations/${id}/status`, { status });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-registrations'] });
    }
  });

  const issueCertMutation = useMutation({
    mutationFn: async ({ userId, activityId }: { userId: string; activityId: string }) => {
      const res = await api.post('/certificates/admin/direct-issue', {
        userId,
        activityId,
        notes: 'Awarded for meritorious completion of community service.'
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin-certificates'] });
      queryClient.invalidateQueries({ queryKey: ['admin-registrations'] });
      setSelectedCert(data.certificate);
    }
  });

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Volunteer Registrations</h1>
          <p className="text-muted-foreground mt-1">Review volunteer sign-ups, mark completion, and manage certifications</p>
        </div>
        <Link to="/admin/certificates">
          <Button variant="outline" className="text-xs border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
            <Award className="w-4 h-4 mr-1.5" /> Manage All Certificates
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-4">Volunteer</th>
                  <th className="px-6 py-4">Activity</th>
                  <th className="px-6 py-4">Date Applied</th>
                  <th className="px-6 py-4">Registration Status</th>
                  <th className="px-6 py-4">Certificate</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">Loading registrations...</td>
                  </tr>
                ) : registrations?.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-muted-foreground">No registrations found.</td>
                  </tr>
                ) : (
                  registrations?.map((reg: any) => {
                    const cert = certificates?.find(
                      (c: any) => c.userId === reg.user.id && c.activityId === reg.activity.id
                    );

                    return (
                      <tr key={reg.id} className="border-b hover:bg-muted/30">
                        <td className="px-6 py-4">
                          <div className="font-semibold text-foreground">{reg.user.name}</div>
                          <div className="text-xs text-muted-foreground">{reg.user.email}</div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="font-medium text-foreground">{reg.activity.title}</div>
                          {reg.activity.status === 'COMPLETED' && (
                            <span className="text-[10px] text-slate-500 block">Activity Ended</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-xs text-muted-foreground">
                          {new Date(reg.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                            reg.status === 'APPROVED' ? 'bg-primary/10 text-primary' : 
                            reg.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' :
                            reg.status === 'REJECTED' ? 'bg-destructive/10 text-destructive' : 
                            'bg-accent/20 text-accent-foreground'
                          }`}>
                            {reg.status}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          {cert ? (
                            <div className="flex items-center space-x-1.5">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 font-mono">
                                <Award className="w-3 h-3 mr-1" /> {cert.certificateId}
                              </span>
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground italic">Not issued</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          {reg.status === 'PENDING' && (
                            <>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-xs text-primary border-primary hover:bg-primary/10 h-8"
                                onClick={() => updateStatusMutation.mutate({ id: reg.id, status: 'APPROVED' })}
                              >
                                <Check className="h-3.5 w-3.5 mr-1" /> Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-xs text-destructive border-destructive hover:bg-destructive/10 h-8"
                                onClick={() => updateStatusMutation.mutate({ id: reg.id, status: 'REJECTED' })}
                              >
                                <X className="h-3.5 w-3.5 mr-1" /> Reject
                              </Button>
                            </>
                          )}

                          {reg.status === 'APPROVED' && (
                            <Button
                              size="sm"
                              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white h-8"
                              onClick={() => updateStatusMutation.mutate({ id: reg.id, status: 'COMPLETED' })}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Mark Completed
                            </Button>
                          )}

                          {cert ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-xs h-8"
                              onClick={() => setSelectedCert(cert)}
                            >
                              <Eye className="w-3.5 h-3.5 mr-1" /> View Cert
                            </Button>
                          ) : (reg.status === 'APPROVED' || reg.status === 'COMPLETED') && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs h-8 border-emerald-500/30 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50"
                              onClick={() => issueCertMutation.mutate({ userId: reg.user.id, activityId: reg.activity.id })}
                              disabled={issueCertMutation.isPending}
                            >
                              <Award className="w-3.5 h-3.5 mr-1" /> Issue Cert
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* View Certificate Modal */}
      {selectedCert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto">
          <div className="relative w-full max-w-5xl my-auto animate-in fade-in zoom-in-95">
            <CertificateDocument
              certificate={selectedCert}
              onClose={() => setSelectedCert(null)}
              showActions={true}
            />
          </div>
        </div>
      )}
    </div>
  );
}
