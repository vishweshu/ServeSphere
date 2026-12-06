import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Users, Smile } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useDashboard } from '@/hooks/useDashboard';
import { Button } from '@/components/Button';
import CertificateDocument from '@/components/CertificateDocument';
import RequestCertificateModal from '@/components/RequestCertificateModal';

import ActiveShiftBanner from '@/components/dashboard/ActiveShiftBanner';
import DashboardStats from '@/components/dashboard/DashboardStats';
import MyActivitiesCard from '@/components/dashboard/MyActivitiesCard';
import RecommendedActivitiesCard from '@/components/dashboard/RecommendedActivitiesCard';
import MyGroupsSidebarCard from '@/components/dashboard/MyGroupsSidebarCard';
import RecentCertificatesCard from '@/components/dashboard/RecentCertificatesCard';

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [selectedCert, setSelectedCert] = useState<any>(null);
  const [requestingActivity, setRequestingActivity] = useState<any>(null);

  const dash = useDashboard();

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0]} <Smile className="inline-block w-5 h-5"/>
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Track your volunteer shifts, verified service hours, and community activities.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/communities">
            <Button variant="outline" className="text-xs h-9 glass-panel">
              <Users className="w-4 h-4 mr-1.5 text-primary" /> My Communities ({dash.groups?.length || 0})
            </Button>
          </Link>
          <Link to="/my-certificates">
            <Button variant="outline" className="text-xs h-9 glass-panel text-emerald-700 dark:text-emerald-300">
              <Award className="w-4 h-4 mr-1.5" /> Certificates ({dash.certificates?.length || 0})
            </Button>
          </Link>
          <Link to="/activities">
            <Button className="text-xs h-9 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
              Explore Activities
            </Button>
          </Link>
        </div>
      </div>

      {/* Active Shift Stopwatch Banner */}
      <ActiveShiftBanner
        activeShift={dash.activeShift}
        onCheckout={dash.checkout}
        isCheckingOut={dash.isCheckingOut}
      />

      {/* Stats Cards */}
      <DashboardStats
        registrationsCount={dash.registrations?.length || 0}
        totalHours={dash.totalHours}
        certsCount={dash.certificates?.length || 0}
        groupsCount={dash.groups?.length || 0}
      />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <MyActivitiesCard
            registrations={dash.registrations}
            isLoading={dash.loadingRegs}
            certificates={dash.certificates}
            activeShift={dash.activeShift}
            onCheckin={({ activityId, code }) => dash.checkin(activityId, code)}
            onCheckout={dash.checkout}
            isCheckingIn={dash.isCheckingIn}
            isCheckingOut={dash.isCheckingOut}
            onSelectCert={setSelectedCert}
            onRequestCert={setRequestingActivity}
          />
          <RecommendedActivitiesCard
            recommendations={dash.recommendations}
            isLoading={dash.loadingRecs}
          />
        </div>

        <div className="space-y-6">
          <MyGroupsSidebarCard
            groups={dash.groups}
            isLoading={dash.loadingGroups}
          />
          <RecentCertificatesCard
            certificates={dash.certificates}
            isLoading={dash.loadingCerts}
            onSelectCert={setSelectedCert}
          />
        </div>
      </div>

      {/* Modals */}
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
