import React from 'react';
import { format } from 'date-fns';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/Card';
import { Button } from '@/components/Button';

interface RecentCertificatesCardProps {
  certificates: any[];
  isLoading: boolean;
  onSelectCert: (cert: any) => void;
}

export const RecentCertificatesCard: React.FC<RecentCertificatesCardProps> = ({
  certificates,
  isLoading,
  onSelectCert
}) => {
  return (
    <Card className="glass-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-base">Recent Certificates</CardTitle>
          <CardDescription className="text-xs">Verified credentials</CardDescription>
        </div>
        <Link to="/my-certificates">
          <Button variant="ghost" size="sm" className="text-xs text-primary -mr-2">View All</Button>
        </Link>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="py-6 text-center text-xs text-muted-foreground">Loading certificates...</div>
        ) : !certificates || certificates.length === 0 ? (
          <div className="text-center py-6 text-xs text-muted-foreground">
            Complete volunteer shifts to earn verified certificates.
          </div>
        ) : (
          <div className="space-y-3">
            {certificates.slice(0, 3).map((cert: any) => {
              const isIssued = cert.status === 'ISSUED';
              const hasHours = isIssued && typeof cert.hours === 'number' && cert.hours > 0;
              return (
                <div
                  key={cert.id}
                  onClick={() => isIssued ? onSelectCert(cert) : null}
                  className={`p-3 rounded-xl border bg-card/70 transition-colors space-y-1 glass-panel ${
                    isIssued ? 'hover:bg-emerald-50/40 cursor-pointer group' : 'opacity-85 cursor-default'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-emerald-700 dark:text-emerald-400">
                      {cert.certificateId}
                    </span>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      !isIssued
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-500/20'
                        : hasHours 
                          ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' 
                          : 'bg-muted text-muted-foreground'
                    }`}>
                      {!isIssued ? 'Pending Admin' : hasHours ? `${cert.hours} hrs` : 'No Time'}
                    </span>
                  </div>
                  <h5 className="font-bold text-xs text-foreground line-clamp-1 group-hover:text-emerald-700 transition-colors">
                    {cert.activityTitle || cert.activity?.title}
                  </h5>
                  <div className="text-[10px] text-muted-foreground flex items-center justify-between">
                    <span>{isIssued ? `Issued ${cert.issueDate ? format(new Date(cert.issueDate), 'MMM d, yyyy') : 'Recent'}` : 'Awaiting admin issuance'}</span>
                    {isIssued ? (
                      <span className="text-emerald-600 font-medium group-hover:underline flex items-center gap-0.5">
                        View <ArrowRight className="w-3 h-3" />
                      </span>
                    ) : (
                      <span className="text-amber-600 dark:text-amber-400 font-medium text-[10px] flex items-center gap-1">
                        <Clock className="w-3 h-3 inline-block" /> Awaiting Admin
                      </span>
                    )}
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

export default RecentCertificatesCard;
