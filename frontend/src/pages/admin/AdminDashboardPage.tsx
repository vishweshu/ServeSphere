/**
 * ============================================================================
 * Source File: frontend/src/pages/admin/AdminDashboardPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Admin Dashboard displaying platform metrics and activity overview.
 * ============================================================================
 */

import { useQuery } from '@tanstack/react-query';
import api from '@/utils/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/Card';
import { Users, Calendar, Activity, CheckCircle } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { Navigate, Link } from 'react-router-dom';

export default function AdminDashboardPage() {
  const { user } = useAuthStore();

  if (user?.role !== 'ADMIN') {
    return <Navigate to="/dashboard" />;
  }

  const { data: activities } = useQuery({
    queryKey: ['admin-activities'],
    queryFn: async () => {
      const res = await api.get('/activities');
      return res.data;
    }
  });

  const { data: stats } = useQuery({
    queryKey: ['public-stats'],
    queryFn: async () => (await api.get('/stats')).data
  });

  const publishedCount = activities?.filter((a: any) => a.status === 'PUBLISHED').length || 0;
  const completedCount = activities?.filter((a: any) => a.status === 'COMPLETED').length || 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">Manage the ServeSphere platform</p>
        </div>
        <div className="space-x-4">
          <Link to="/admin/activities" className="text-sm font-medium hover:underline text-primary">Manage Activities</Link>
          <Link to="/admin/registrations" className="text-sm font-medium hover:underline text-primary">View Registrations</Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Registered Volunteers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats ? stats.volunteersCount : '—'}</div>
            <p className="text-xs text-muted-foreground mt-1">{stats ? `${stats.pendingRegistrations} pending registrations` : 'Platform total'}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Published Events</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publishedCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Ongoing or upcoming</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Completed Events</CardTitle>
            <Calendar className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{completedCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Finished & verified</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Service Hours</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats ? `${stats.verifiedHours} hrs` : '—'}</div>
            <p className="text-xs text-muted-foreground mt-1">Verified total</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
            <CardDescription>Overview of the platform's activities</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                  <tr>
                    <th className="px-4 py-3">Activity Title</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {activities?.map((a: any) => (
                    <tr key={a.id} className="border-b hover:bg-muted/30">
                      <td className="px-4 py-3 font-medium text-foreground">
                        <Link to={`/admin/activities/${a.id}/attendance`} className="hover:text-primary hover:underline">
                          {a.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3">{a.category}</td>
                      <td className="px-4 py-3">{new Date(a.date).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          a.status === 'COMPLETED'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                            : 'bg-primary/10 text-primary'
                        }`}>
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
