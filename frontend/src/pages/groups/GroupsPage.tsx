/**
 * ============================================================================
 * Source File: frontend/src/pages/groups/GroupsPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Group discovery hub, group creation for admins, join via code, 
 *              and volunteer group memberships.
 * ============================================================================
 */

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Users, Plus, Key, Shield, Sparkles, CheckCircle, ArrowRight, Lock, Globe, LogOut, X } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function GroupsPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');
  const [isCreating, setIsCreating] = useState(false);
  const [isJoiningByCode, setIsJoiningByCode] = useState(false);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joiningGroup, setJoiningGroup] = useState<any>(null);
  const [groupKeyInput, setGroupKeyInput] = useState('');
  const [joinMsg, setJoinMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: 'Environment',
    isPrivate: false
  });

  const isAdmin = user?.role === 'ADMIN';

  // 1. Fetch All Groups
  const { data: allGroups, isLoading: loadingAll } = useQuery({
    queryKey: ['groups'],
    queryFn: async () => (await api.get('/groups')).data
  });

  // 2. Fetch My Groups
  const { data: myGroups, isLoading: loadingMy } = useQuery({
    queryKey: ['my-groups'],
    queryFn: async () => (await api.get('/groups/my-groups')).data,
    enabled: !!user
  });

  // Create Group Mutation (Admin)
  const createMutation = useMutation({
    mutationFn: async (data: any) => (await api.post('/groups', data)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['my-groups'] });
      setIsCreating(false);
      setFormData({ name: '', description: '', category: 'Environment', isPrivate: false });
      setJoinMsg({ type: 'success', text: 'Community created successfully!' });
    },
    onError: (err: any) => {
      setJoinMsg({ type: 'error', text: err.response?.data?.error || 'Failed to create community' });
    }
  });

  // Join Group Mutation (Requires Key)
  const joinMutation = useMutation({
    mutationFn: async ({ groupId, joinCode }: { groupId?: string; joinCode: string }) => {
      return (await api.post('/groups/join', { groupId, joinCode })).data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['my-groups'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      setJoinMsg({ type: 'success', text: data.message || 'Successfully joined community!' });
      setIsJoiningByCode(false);
      setJoiningGroup(null);
      setJoinCodeInput('');
      setGroupKeyInput('');
    },
    onError: (err: any) => {
      setJoinMsg({ type: 'error', text: err.response?.data?.error || 'Failed to join community. Please check key.' });
    }
  });

  // Leave Group Mutation
  const leaveMutation = useMutation({
    mutationFn: async (groupId: string) => (await api.post(`/groups/${groupId}/leave`)).data,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['my-groups'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      setJoinMsg({ type: 'success', text: data.message || 'Left community successfully' });
    },
    onError: (err: any) => {
      setJoinMsg({ type: 'error', text: err.response?.data?.error || 'Failed to leave community' });
    }
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const handleJoinByCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCodeInput.trim()) return;
    joinMutation.mutate({ joinCode: joinCodeInput.trim().toUpperCase() });
  };

  const displayedGroups = activeTab === 'my' ? (myGroups || []) : (allGroups || []);
  const isLoading = activeTab === 'my' ? loadingMy : loadingAll;

  return (
    <div className="container mx-auto px-4 py-10 max-w-7xl">
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8 border-b pb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 text-xs font-semibold mb-3">
            <Users className="w-3.5 h-3.5" /> ServeSphere Community Hubs & Clubs
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground">
            Volunteer Communities & Chapters
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm sm:text-base">
            Join interest-based communities to collaborate with fellow volunteers and gain exclusive access to community-specific missions and events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user && (
            <Button
              variant="outline"
              onClick={() => { setIsJoiningByCode(!isJoiningByCode); setIsCreating(false); }}
              className="text-xs border-primary/40 hover:bg-primary/5"
            >
              <Key className="w-3.5 h-3.5 mr-1.5 text-primary" /> Join with Code
            </Button>
          )}

          {isAdmin && (
            <Button
              onClick={() => { setIsCreating(!isCreating); setIsJoiningByCode(false); }}
              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm"
            >
              <Plus className="w-4 h-4 mr-1.5" /> {isCreating ? 'Cancel' : 'Create New Community'}
            </Button>
          )}
        </div>
      </div>

      {/* Notification Message */}
      {joinMsg && (
        <div className={`mb-6 p-4 rounded-xl flex items-center justify-between text-sm font-medium border animate-in fade-in ${
          joinMsg.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800' 
            : 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800'
        }`}>
          <span>{joinMsg.text}</span>
          <button onClick={() => setJoinMsg(null)} className="p-1 rounded-md opacity-70 hover:opacity-100 ml-4 transition-opacity">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Join By Code Form Modal / Card */}
      {isJoiningByCode && (
        <Card className="mb-8 border-primary/40 bg-card/80 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Key className="w-5 h-5 text-primary" /> Enter 6-Digit Community Access Code
            </CardTitle>
            <CardDescription>
              Got a private invite code from your organization or chapter lead? Enter it below to unlock instant membership.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoinByCode} className="flex flex-col sm:flex-row gap-3 max-w-md">
              <Input
                placeholder="e.g. ECO2026"
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                className="uppercase tracking-widest font-mono font-bold text-center sm:text-left"
                maxLength={10}
                required
              />
              <Button type="submit" disabled={joinMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white shrink-0">
                {joinMutation.isPending ? 'Verifying...' : 'Unlock & Join'}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Create Group Form (Admin) */}
      {isCreating && (
        <Card className="mb-8 border-emerald-500/40 shadow-lg bg-card/90">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-600" /> Create a New Volunteer Community
            </CardTitle>
            <CardDescription>
              Create a community to organize exclusive volunteer activities, assign coordinators, and manage a dedicated member roster.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Community Name</label>
                  <Input
                    required
                    placeholder="e.g. Green Earth Conservation Brigade"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-foreground">Primary Focus / Category</label>
                  <select
                    className="flex h-10 w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-foreground px-3 py-2 text-sm ring-offset-background shadow-2xs"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="Environment">Environment & Ecology</option>
                    <option value="Healthcare">Healthcare & Emergency Relief</option>
                    <option value="Education">Education & Digital Literacy</option>
                    <option value="Youth & Community">Youth & Community Development</option>
                    <option value="Animal Welfare">Animal Welfare & Rescue</option>
                    <option value="Disaster Response">Disaster Response & Triage</option>
                  </select>
                </div>
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-xs font-semibold text-foreground">Description & Objectives</label>
                  <Input
                    required
                    placeholder="Describe your community's mission, goals, and who should join..."
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isPrivate"
                  checked={formData.isPrivate}
                  onChange={(e) => setFormData({ ...formData, isPrivate: e.target.checked })}
                  className="h-4 w-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                />
                <label htmlFor="isPrivate" className="text-xs text-muted-foreground cursor-pointer">
                  <span className="font-semibold text-foreground">Private Chapter</span> (Requires 6-digit Join Code to view & join)
                </label>
              </div>

              <div className="flex gap-3 pt-2">
                <Button type="submit" disabled={createMutation.isPending} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                  {createMutation.isPending ? 'Creating Community...' : 'Create & Launch Community'}
                </Button>
                <Button type="button" variant="ghost" onClick={() => setIsCreating(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b mb-6 pb-2">
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-2 px-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
            activeTab === 'all'
              ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
              : 'border-transparent text-muted-foreground hover:text-foreground'
          }`}
        >
          <Globe className="w-4 h-4" /> Discover All Communities ({allGroups?.length || 0})
        </button>

        {user && (
          <button
            onClick={() => setActiveTab('my')}
            className={`pb-2 px-3 text-sm font-semibold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'my'
                ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            <Sparkles className="w-4 h-4" /> My Communities ({myGroups?.length || 0})
          </button>
        )}
      </div>

      {/* Communities Grid */}
      {isLoading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-muted rounded-2xl" />
          ))}
        </div>
      ) : displayedGroups.length === 0 ? (
        <Card className="py-16 text-center border-dashed">
          <CardContent className="space-y-3">
            <Users className="w-12 h-12 text-muted-foreground/40 mx-auto" />
            <h3 className="text-lg font-bold text-foreground">No communities found</h3>
            <p className="text-sm text-muted-foreground max-w-sm mx-auto">
              {activeTab === 'my' 
                ? 'You have not joined any volunteer communities yet. Explore available communities above or join via access code!'
                : 'No volunteer communities have been created yet.'}
            </p>
            {activeTab === 'my' && (
              <Button variant="outline" size="sm" onClick={() => setActiveTab('all')} className="mt-2">
                Browse All Communities
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedGroups.map((group: any) => {
            const isUserMember = group.isMember || (myGroups && myGroups.some((m: any) => m.id === group.id));

            return (
              <Card key={group.id} className="flex flex-col overflow-hidden clay-card hover:shadow-xl transition-all group">
                <div className="h-32 bg-gradient-to-b from-emerald-500/10 to-transparent border-b border-border/30 relative p-4 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-background/90 backdrop-blur shadow-sm text-foreground">
                      {group.category || 'Community'}
                    </span>
                    {group.isPrivate ? (
                      <span className="flex items-center gap-1 text-[11px] font-semibold bg-amber-500/15 text-amber-800 dark:text-amber-300 px-2 py-0.5 rounded-full backdrop-blur">
                        <Lock className="w-3 h-3" /> Private Chapter
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-[11px] font-semibold bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 px-2 py-0.5 rounded-full backdrop-blur">
                        <Globe className="w-3 h-3" /> Open Community
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isUserMember && (
                      <span className="px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-600 text-white flex items-center gap-1 shadow-sm">
                        <CheckCircle className="w-3.5 h-3.5" /> Member
                      </span>
                    )}
                    {(isUserMember || isAdmin) && group.joinCode && (
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-background/90 text-primary border shadow-sm">
                        Key: {group.joinCode}
                      </span>
                    )}
                  </div>
                </div>

                <CardHeader className="pb-2">
                  <CardTitle className="text-xl group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors line-clamp-1">
                    {group.name}
                  </CardTitle>
                  <CardDescription className="line-clamp-2 text-xs sm:text-sm">
                    {group.description || 'Dedicated to community service and volunteer empowerment.'}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 space-y-3 pb-3">
                  <div className="flex items-center justify-between text-xs text-muted-foreground pt-1 border-t">
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-primary" />
                      <strong className="text-foreground">{group.memberCount || group._count?.members || 1}</strong> members
                    </span>
                    <span>
                      <strong className="text-foreground">{group.activityCount || group._count?.activities || 0}</strong> events
                    </span>
                  </div>

                  {group.creator?.name && (
                    <p className="text-[11px] text-muted-foreground truncate">
                      Organized by: <span className="font-medium text-foreground">{group.creator.name}</span>
                    </p>
                  )}
                </CardContent>

                <CardFooter className="pt-2 border-t border-border/40 flex items-center justify-between gap-2">
                  <Link to={`/communities/${group.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full text-xs hover:border-emerald-500">
                      View Community Hub <ArrowRight className="w-3 h-3 ml-1" />
                    </Button>
                  </Link>

                  {user && !isAdmin && (
                    <>
                      {isUserMember ? (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={leaveMutation.isPending}
                          onClick={() => leaveMutation.mutate(group.id)}
                          className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 px-2.5"
                          title="Leave Community"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          disabled={joinMutation.isPending}
                          onClick={() => {
                            setJoiningGroup(group);
                            setGroupKeyInput('');
                            setJoinMsg(null);
                          }}
                          className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white px-4 shadow-sm"
                        >
                          <Key className="w-3 h-3 mr-1" /> Join with Key
                        </Button>
                      )}
                    </>
                  )}
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Mandatory Group Join Key Modal */}
      {joiningGroup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-modal w-full max-w-md rounded-3xl p-6 border border-white/60 dark:border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-foreground">Join {joiningGroup.name}</h3>
                  <p className="text-xs text-muted-foreground">{joiningGroup.category || 'Volunteer Chapter'}</p>
                </div>
              </div>
              <button onClick={() => setJoiningGroup(null)} className="text-muted-foreground hover:text-foreground p-1 rounded-md transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              To join this volunteer community, you must enter the private <strong>Community Join Key</strong> provided by your community organizer or administrator.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!groupKeyInput.trim()) return;
                joinMutation.mutate({ groupId: joiningGroup.id, joinCode: groupKeyInput.trim().toUpperCase() });
              }}
              className="space-y-4"
            >
              <div>
                <label className="text-xs font-bold uppercase tracking-wider block mb-1.5 text-foreground">
                  Community Join Key *
                </label>
                <Input
                  autoFocus
                  required
                  placeholder="e.g. ECOTREE or RED2026"
                  value={groupKeyInput}
                  onChange={(e) => setGroupKeyInput(e.target.value.toUpperCase())}
                  className="font-mono uppercase tracking-widest font-bold h-11 text-center glass-input"
                  maxLength={12}
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="ghost" onClick={() => setJoiningGroup(null)} className="text-xs">
                  Cancel
                </Button>
                <Button type="submit" disabled={joinMutation.isPending || !groupKeyInput.trim()} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5">
                  {joinMutation.isPending ? 'Verifying Key...' : 'Unlock & Join Community'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
