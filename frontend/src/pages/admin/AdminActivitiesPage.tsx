/**
 * ============================================================================
 * Source File: frontend/src/pages/admin/AdminActivitiesPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Admin management interface for publishing activities, assigning groups,
 *              live attendance & QR check-in desks, and completions.
 * ============================================================================
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { useAuthStore } from '@/store/authStore';
import { Navigate, Link } from 'react-router-dom';
import { Plus, CheckCircle2, Award, QrCode, Users, Shield, Key } from 'lucide-react';

export default function AdminActivitiesPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Environment',
    date: '',
    startTime: '09:00',
    endTime: '13:00',
    location: '',
    capacity: 50,
    groupId: 'NONE',
    checkInCode: ''
  });

  if (user?.role !== 'ADMIN') return <Navigate to="/dashboard" />;

  const { data: activities } = useQuery({
    queryKey: ['admin-activities'],
    queryFn: async () => (await api.get('/activities')).data
  });

  const { data: groups } = useQuery({
    queryKey: ['admin-groups-list'],
    queryFn: async () => (await api.get('/groups')).data
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      return (await api.post('/activities', {
        ...data,
        groupId: data.groupId === 'NONE' ? null : data.groupId,
        capacity: Number(data.capacity) || 30,
        status: 'PUBLISHED'
      })).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-activities'] });
      setIsCreating(false);
      setFormData({
        title: '',
        description: '',
        category: 'Environment',
        date: '',
        startTime: '09:00',
        endTime: '13:00',
        location: '',
        capacity: 50,
        groupId: 'NONE',
        checkInCode: ''
      });
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return (await api.put(`/activities/${id}/status`, { status })).data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-activities'] });
      queryClient.invalidateQueries({ queryKey: ['admin-registrations'] });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Manage Activities & Attendance</h1>
          <p className="text-muted-foreground mt-1 text-sm">Create community-exclusive or public events, manage live QR attendance desks, and verify completions.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/communities">
            <Button variant="outline" className="text-xs border-primary/30">
              <Users className="w-4 h-4 mr-1.5 text-primary" /> Communities Hub
            </Button>
          </Link>
          <Link to="/admin/certificates">
            <Button variant="outline" className="text-xs border-emerald-500/30 text-emerald-700 dark:text-emerald-300">
              <Award className="w-4 h-4 mr-1.5" /> Certificates
            </Button>
          </Link>
          <Button onClick={() => setIsCreating(!isCreating)} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs">
            <Plus className="h-4 w-4 mr-1.5" /> {isCreating ? 'Cancel' : 'Create Event'}
          </Button>
        </div>
      </div>

      {/* Create Activity Form */}
      {isCreating && (
        <Card className="mb-8 border-emerald-500/40 shadow-lg bg-card/90">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600" /> Publish New Activity
            </CardTitle>
            <CardDescription>
              Assign the event to a specific community for exclusive member visibility, or make it open to all platform volunteers.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-semibold">Activity Title</label>
                  <Input required placeholder="e.g. Coastal Cleanup & Marine Conservation Workshop" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                </div>

                {/* Community Assignment Selector */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-emerald-600" /> Community Assignment / Visibility
                  </label>
                  <select
                    className="flex h-10 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground px-3 py-2 text-sm ring-offset-background shadow-2xs"
                    value={formData.groupId}
                    onChange={e => setFormData({ ...formData, groupId: e.target.value })}
                  >
                    <option value="NONE">Public (Visible to All Volunteers)</option>
                    {groups?.map((g: any) => (
                      <option key={g.id} value={g.id}>
                        Exclusive to Community: {g.name}
                      </option>
                    ))}
                  </select>
                  <p className="text-[11px] text-muted-foreground">If assigned to a community, only verified members of that community can view and register.</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Category</label>
                  <select
                    className="flex h-10 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground px-3 py-2 text-sm ring-offset-background shadow-2xs"
                    value={formData.category}
                    onChange={e => setFormData({...formData, category: e.target.value})}
                  >
                    <option value="Environment">Environment & Ecology</option>
                    <option value="Healthcare">Healthcare & Emergency Relief</option>
                    <option value="Education">Education & Digital Literacy</option>
                    <option value="Youth & Community">Youth & Community</option>
                    <option value="Disaster Response">Disaster Response</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Date</label>
                  <Input type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Capacity (Volunteers)</label>
                  <Input type="number" required min={1} value={formData.capacity} onChange={e => setFormData({...formData, capacity: Number(e.target.value)})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Start Time</label>
                  <Input type="time" required value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">End Time</label>
                  <Input type="time" required value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold">Location / Venue</label>
                  <Input required placeholder="e.g. Central Biodiversity Park, Mumbai" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-primary" /> Check-In Passcode (Optional)
                  </label>
                  <Input
                    placeholder="Leave empty to auto-generate (e.g. ECOTREE)"
                    value={formData.checkInCode}
                    onChange={e => setFormData({...formData, checkInCode: e.target.value.toUpperCase()})}
                    className="uppercase font-mono font-semibold"
                  />
                </div>

                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-semibold">Description</label>
                  <Input required placeholder="Brief summary of tasks, activities, and purpose..." value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                </div>
              </div>

              {createMutation.error && (
                <p className="text-xs text-destructive">
                  {(createMutation.error as any).response?.data?.error || createMutation.error.message}
                </p>
              )}

              <div className="flex gap-2 pt-2">
                <Button type="submit" disabled={createMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs">
                  {createMutation.isPending ? 'Publishing...' : 'Publish Activity'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setIsCreating(false)} className="text-xs">
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Activities Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b">
                <tr>
                  <th className="px-6 py-4">Activity & Visibility</th>
                  <th className="px-6 py-4">Date & Time</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Capacity</th>
                  <th className="px-6 py-4 text-right">Actions & Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {activities?.map((a: any) => (
                  <tr key={a.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-foreground">{a.title}</div>
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-xs font-semibold uppercase text-emerald-700 dark:text-emerald-400">
                          {a.category}
                        </span>
                        {a.group ? (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30">
                            Community: {a.group.name}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-muted text-muted-foreground">
                            Public
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-xs text-muted-foreground">
                      <div className="font-semibold text-foreground">{new Date(a.date).toLocaleDateString()}</div>
                      <div>{a.startTime} - {a.endTime}</div>
                    </td>

                    <td className="px-6 py-4 text-xs text-muted-foreground">{a.location}</td>

                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        a.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20' :
                        a.status === 'PUBLISHED' ? 'bg-primary/10 text-primary' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {a.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-mono text-xs">
                      {(() => {
                        const registered = a._count?.registrations || 0;
                        const remaining = a.capacity - registered;
                        return (
                          <span className={remaining > 0 ? 'text-emerald-600 font-semibold' : 'text-destructive font-semibold'}>
                            {remaining} left <span className="text-muted-foreground font-normal">/ {a.capacity}</span>
                          </span>
                        );
                      })()}
                    </td>

                    <td className="px-6 py-4 text-right space-x-2">
                      {/* Attendance Desk Button */}
                      <Link to={`/admin/activities/${a.id}/attendance`}>
                        <Button
                          size="sm"
                          className="text-xs bg-emerald-700 hover:bg-emerald-800 text-white h-8 shadow-sm"
                        >
                          <QrCode className="w-3.5 h-3.5 mr-1" /> Attendance Desk
                        </Button>
                      </Link>

                      {a.status !== 'COMPLETED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs text-emerald-700 dark:text-emerald-300 border-emerald-500/30 hover:bg-emerald-50 h-8"
                          onClick={() => updateStatusMutation.mutate({ id: a.id, status: 'COMPLETED' })}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" /> Complete
                        </Button>
                      )}

                      {a.status === 'COMPLETED' && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-xs text-muted-foreground h-8"
                          onClick={() => updateStatusMutation.mutate({ id: a.id, status: 'PUBLISHED' })}
                        >
                          Reopen
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
