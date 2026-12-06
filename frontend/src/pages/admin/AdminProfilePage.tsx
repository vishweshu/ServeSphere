/**
 * ============================================================================
 * Source File: frontend/src/pages/admin/AdminProfilePage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Admin profile view and management page with platform metrics.
 * ============================================================================
 */

import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { User, Mail, Phone, MapPin, Building2, FileText, Calendar, ShieldCheck, Save, X, Pencil } from 'lucide-react';
import { format } from 'date-fns';
import { Navigate } from 'react-router-dom';

export default function AdminProfilePage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [isEditing, setIsEditing] = useState(false);

  if (!user) return <Navigate to="/admin/login" />;
  if (user.role !== 'ADMIN') return <Navigate to="/dashboard" />;

  const { data: profile, isLoading } = useQuery({
    queryKey: ['admin-profile'],
    queryFn: async () => (await api.get('/profile')).data,
  });

  const [formData, setFormData] = useState({
    name: '', phone: '', city: '', organization: '', bio: ''
  });

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        phone: profile.phone || '',
        city: profile.city || '',
        organization: profile.organization || '',
        bio: profile.bio || '',
      });
    }
  }, [profile]);

  const updateMutation = useMutation({
    mutationFn: async (data: typeof formData) => (await api.put('/profile', data)).data,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['admin-profile'] });
      setIsEditing(false);
      const authStore = useAuthStore.getState();
      if (authStore.user) {
        authStore.login({ ...authStore.user, name: data.name }, authStore.token!);
      }
    }
  });

  const handleSave = () => {
    updateMutation.mutate(formData);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="h-48 bg-muted rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Admin Profile</h1>
          <p className="text-muted-foreground mt-1">Manage your administrator account settings</p>
        </div>
        <Button
          onClick={() => setIsEditing(!isEditing)}
          variant={isEditing ? 'outline' : 'default'}
          className={isEditing ? 'text-xs' : 'text-xs bg-emerald-600 hover:bg-emerald-700 text-white'}
        >
          {isEditing ? (
            <><X className="w-4 h-4 mr-1.5" /> Cancel</>
          ) : (
            <><Pencil className="w-4 h-4 mr-1.5" /> Edit Profile</>
          )}
        </Button>
      </div>

      {/* Profile Card */}
      <Card className="border-primary/10">
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet-600 to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-md">
              {profile?.name?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div>
              <CardTitle className="text-xl">{profile?.name}</CardTitle>
              <CardDescription className="flex items-center gap-1.5 mt-1">
                <Mail className="w-3.5 h-3.5" /> {profile?.email}
              </CardDescription>
              <span className="inline-flex items-center mt-2 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-800 gap-1">
                <ShieldCheck className="w-3 h-3" /> ADMINISTRATOR
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {isEditing ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2"><User className="w-4 h-4 text-muted-foreground" /> Full Name</label>
                <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2"><Phone className="w-4 h-4 text-muted-foreground" /> Phone</label>
                  <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} placeholder="+91..." />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium flex items-center gap-2"><MapPin className="w-4 h-4 text-muted-foreground" /> City</label>
                  <Input value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} placeholder="e.g., Mumbai" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2"><Building2 className="w-4 h-4 text-muted-foreground" /> Organization</label>
                <Input value={formData.organization} onChange={e => setFormData({...formData, organization: e.target.value})} placeholder="e.g., ServeSphere Foundation" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2"><FileText className="w-4 h-4 text-muted-foreground" /> Bio</label>
                <textarea
                  className="flex w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-foreground ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30 focus-visible:border-emerald-500 min-h-[100px] resize-y transition-colors shadow-2xs"
                  value={formData.bio}
                  onChange={e => setFormData({...formData, bio: e.target.value})}
                  placeholder="Describe your role and responsibilities..."
                />
              </div>
              {updateMutation.error && (
                <p className="text-sm text-destructive">{(updateMutation.error as any).response?.data?.error || 'Failed to update profile'}</p>
              )}
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Phone</p>
                    <p className="text-sm font-medium text-foreground">{profile?.phone || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">City</p>
                    <p className="text-sm font-medium text-foreground">{profile?.city || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Building2 className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Organization</p>
                    <p className="text-sm font-medium text-foreground">{profile?.organization || 'Not provided'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Calendar className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Account Created</p>
                    <p className="text-sm font-medium text-foreground">{profile?.createdAt ? format(new Date(profile.createdAt), 'MMMM d, yyyy') : '—'}</p>
                  </div>
                </div>
              </div>
              {profile?.bio && (
                <div className="pt-4 border-t">
                  <div className="flex items-start gap-3">
                    <FileText className="w-4 h-4 mt-0.5 text-muted-foreground shrink-0" />
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">Bio</p>
                      <p className="text-sm text-foreground whitespace-pre-wrap">{profile.bio}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>

        {isEditing && (
          <CardFooter className="flex justify-end gap-2 border-t pt-4">
            <Button variant="outline" className="text-xs" onClick={() => setIsEditing(false)}>
              Cancel
            </Button>
            <Button
              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
              onClick={handleSave}
              disabled={updateMutation.isPending}
            >
              <Save className="w-4 h-4 mr-1.5" />
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}
