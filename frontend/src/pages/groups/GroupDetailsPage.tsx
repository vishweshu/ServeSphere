/**
 * ============================================================================
 * Source File: frontend/src/pages/groups/GroupDetailsPage.tsx
 * Author: Written by Programmer / Developer
 * Project: ServeSphere - Volunteer & Community Service Management Portal
 * Description: Group Detail Hub displaying group members, exclusive events, 
 *              and joining controls.
 * ============================================================================
 */

import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';
import { useAuthStore } from '@/store/authStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/Card';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Users, Calendar, MapPin, ArrowLeft, Lock, Globe, CheckCircle, ShieldCheck, Key, Clock, X } from 'lucide-react';
import { format } from 'date-fns';
import { useState } from 'react';

export default function GroupDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [joinKeyInput, setJoinKeyInput] = useState('');

  const { data: group, isLoading } = useQuery({
    queryKey: ['group', id],
    queryFn: async () => (await api.get(`/groups/${id}`)).data
  });

  const joinMutation = useMutation({
    mutationFn: async (code: string) => (await api.post('/groups/join', { groupId: id, joinCode: code })).data,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['group', id] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['my-groups'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      setMsg({ type: 'success', text: data.message || 'Joined community successfully!' });
      setShowJoinModal(false);
      setJoinKeyInput('');
    },
    onError: (err: any) => {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to join community. Please check key.' });
    }
  });

  const leaveMutation = useMutation({
    mutationFn: async () => (await api.post(`/groups/${id}/leave`)).data,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['group', id] });
      queryClient.invalidateQueries({ queryKey: ['groups'] });
      queryClient.invalidateQueries({ queryKey: ['my-groups'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      setMsg({ type: 'success', text: 'Left community successfully.' });
    },
    onError: (err: any) => {
      setMsg({ type: 'error', text: err.response?.data?.error || 'Failed to leave community' });
    }
  });

  if (isLoading) {
    return <div className="container mx-auto px-4 py-20 text-center text-muted-foreground animate-pulse">Loading community details...</div>;
  }

  if (!group) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold text-destructive">Community Not Found</h2>
        <Button onClick={() => navigate('/communities')} className="mt-4">Back to Communities</Button>
      </div>
    );
  }

  const isMember = group.isMember;
  const isAdmin = user?.role === 'ADMIN' || group.isAdminUser;

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <Button variant="ghost" onClick={() => navigate('/communities')} className="mb-6 -ml-3 text-xs">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to All Communities
      </Button>

      {/* Banner / Hero Section */}
      <div className="rounded-3xl p-6 sm:p-8 mb-8 bg-gradient-to-br from-emerald-700 via-teal-700 to-slate-900 text-white shadow-lg relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur">
                {group.category || 'General'}
              </span>
              {group.isPrivate ? (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-400/20 text-amber-200 flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5" /> Private Chapter
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-400/20 text-emerald-200 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5" /> Open Community
                </span>
              )}
              {isMember && (
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500 text-white flex items-center gap-1 shadow-sm">
                  <CheckCircle className="w-3.5 h-3.5" /> You are a Member
                </span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{group.name}</h1>
            <p className="text-emerald-100 text-sm sm:text-base leading-relaxed">
              {group.description || 'Dedicated to volunteer mobilization and community initiatives.'}
            </p>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs sm:text-sm text-emerald-100/90 font-medium">
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-emerald-300" /> {group.memberCount} active members
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-emerald-300" /> {group.activityCount} exclusive events
              </span>
              {(isMember || isAdmin) && group.joinCode && (
                <span className="flex items-center gap-1.5 font-mono bg-black/30 px-2.5 py-1 rounded-md border border-white/10">
                  <Key className="w-3.5 h-3.5 text-amber-300" /> Join Key: <strong className="text-white">{group.joinCode}</strong>
                </span>
              )}
            </div>
          </div>

          {/* Action button */}
          <div className="shrink-0">
            {user ? (
              isMember ? (
                <Button
                  variant="outline"
                  onClick={() => leaveMutation.mutate()}
                  disabled={leaveMutation.isPending}
                  className="bg-white/10 hover:bg-rose-600 hover:text-white border-white/20 text-white text-xs"
                >
                  Leave Community
                </Button>
              ) : (
                <Button
                  onClick={() => {
                    setShowJoinModal(true);
                    setJoinKeyInput('');
                    setMsg(null);
                  }}
                  className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold px-6 text-sm shadow-md"
                >
                  <Key className="w-4 h-4 mr-2" /> Enter Key to Join
                </Button>
              )
            ) : (
              <Button onClick={() => navigate('/login')} className="bg-white text-slate-900 font-bold text-xs">
                Login to Join
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Mandatory Group Join Key Modal */}
      {showJoinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="glass-modal w-full max-w-md rounded-3xl p-6 border border-white/60 dark:border-white/10 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center space-x-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-foreground">Join {group.name}</h3>
                  <p className="text-xs text-muted-foreground">{group.category || 'Volunteer Chapter'}</p>
                </div>
              </div>
              <button onClick={() => setShowJoinModal(false)} className="text-muted-foreground hover:text-foreground p-1 rounded-md transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              To join this community, you must enter the private <strong>Community Join Key</strong> provided by your community organizer or administrator.
            </p>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!joinKeyInput.trim()) return;
                joinMutation.mutate(joinKeyInput.trim().toUpperCase());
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
                  placeholder="e.g. RED2026 or ECOTREE"
                  value={joinKeyInput}
                  onChange={(e) => setJoinKeyInput(e.target.value.toUpperCase())}
                  className="font-mono uppercase tracking-widest font-bold h-11 text-center glass-input"
                  maxLength={12}
                />
              </div>

              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="ghost" onClick={() => setShowJoinModal(false)} className="text-xs">
                  Cancel
                </Button>
                <Button type="submit" disabled={joinMutation.isPending || !joinKeyInput.trim()} className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5">
                  {joinMutation.isPending ? 'Verifying Key...' : 'Unlock & Join Community'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {msg && (
        <div className={`mb-6 p-4 rounded-xl text-sm font-medium border ${
          msg.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          {msg.text}
        </div>
      )}

      {/* Main Content: Exclusive Events & Members */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Group Exclusive Events */}
        <div className="lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
              <Calendar className="w-5 h-5 text-emerald-600" /> Community Exclusive Activities
            </h2>
            <span className="text-xs font-semibold text-muted-foreground">
              {group.activities?.length || 0} Events
            </span>
          </div>

          {!isMember && !isAdmin ? (
            <Card className="border-amber-500/30 bg-amber-500/5 text-center py-12 px-6">
              <CardContent className="space-y-3">
                <Lock className="w-10 h-10 text-amber-600 mx-auto" />
                <h3 className="text-lg font-bold text-foreground">Exclusive Community Events Locked</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">
                  The organizer has restricted event viewings and registrations to verified members of <strong>{group.name}</strong>.
                </p>
                {user ? (
                  <Button onClick={() => { setShowJoinModal(true); setJoinKeyInput(''); }} className="bg-emerald-600 hover:bg-emerald-700 text-white mt-2">
                    Enter Key to Join Community
                  </Button>
                ) : (
                  <Button onClick={() => navigate('/login')} className="mt-2">
                    Log in to Join Community
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : group.activities?.length === 0 ? (
            <Card className="py-12 text-center border-dashed">
              <CardContent className="space-y-2">
                <Calendar className="w-10 h-10 text-muted-foreground/40 mx-auto" />
                <h4 className="font-semibold text-foreground">No active events for this community</h4>
                <p className="text-xs text-muted-foreground">Stay tuned! The community administrator will publish upcoming volunteer activities soon.</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {group.activities.map((activity: any) => (
                <Card key={activity.id} className="border hover:shadow-md transition-all">
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                        {activity.category}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        activity.status === 'PUBLISHED' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {activity.status}
                      </span>
                    </div>
                    <CardTitle className="text-lg font-bold">
                      <Link to={`/activities/${activity.id}`} className="hover:text-emerald-600 transition-colors">
                        {activity.title}
                      </Link>
                    </CardTitle>
                    <CardDescription className="line-clamp-2 text-xs">
                      {activity.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mb-4">
                      <span className="flex items-center gap-1 font-medium text-foreground">
                        <Calendar className="w-3.5 h-3.5 text-primary" />
                        {format(new Date(activity.date), 'EEEE, MMM d, yyyy')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-primary" />
                        {activity.startTime} - {activity.endTime}
                      </span>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-primary" />
                        {activity.location}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t">
                      <span className="text-xs text-muted-foreground">
                        <strong className="text-foreground">{activity._count?.registrations || 0}</strong> / {activity.capacity} volunteers registered
                      </span>
                      <Link to={`/activities/${activity.id}`}>
                        <Button size="sm" className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white">
                          View & Register
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Group Members Roster */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-emerald-600" /> Member Roster
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  {group.members?.length || 0} members
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!isMember && !isAdmin ? (
                <p className="text-xs text-muted-foreground text-center py-4">
                  Join the community to view fellow members and coordinators.
                </p>
              ) : group.members?.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-4">No members yet.</p>
              ) : (
                <div className="divide-y max-h-96 overflow-y-auto pr-1">
                  {group.members.map((m: any) => (
                    <div key={m.id} className="py-2.5 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 font-bold flex items-center justify-center text-xs shrink-0">
                          {m.user?.name?.charAt(0) || 'U'}
                        </div>
                        <div className="truncate">
                          <p className="font-semibold text-foreground truncate">{m.user?.name}</p>
                          <p className="text-[10px] text-muted-foreground truncate">{m.user?.city || 'Volunteer'}</p>
                        </div>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        m.role === 'ADMIN' ? 'bg-primary/10 text-primary' : 'bg-muted text-muted-foreground'
                      }`}>
                        {m.role}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Community Organizer Card */}
          <Card className="bg-muted/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-primary" /> Community Organizer
              </CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-1">
              <p className="font-bold text-foreground">{group.creator?.name || 'ServeSphere Admin'}</p>
              <p className="text-muted-foreground">{group.creator?.organization || 'ServeSphere Foundation'}</p>
              {isAdmin && group.creator?.email && (
                <p className="text-muted-foreground font-mono text-[11px] pt-1">{group.creator.email}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
