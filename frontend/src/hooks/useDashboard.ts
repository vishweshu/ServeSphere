import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/utils/api';

export function useDashboard() {
  const queryClient = useQueryClient();

  const { data: recommendations, isLoading: loadingRecs } = useQuery({
    queryKey: ['recommendations'],
    queryFn: async () => (await api.get('/recommendations')).data
  });

  const { data: registrations, isLoading: loadingRegs } = useQuery({
    queryKey: ['my-registrations'],
    queryFn: async () => (await api.get('/registrations/my-registrations')).data
  });

  const { data: certificates, isLoading: loadingCerts } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: async () => (await api.get('/certificates/my-certificates')).data
  });

  const { data: groups, isLoading: loadingGroups } = useQuery({
    queryKey: ['my-groups'],
    queryFn: async () => (await api.get('/groups/my-groups')).data
  });

  const { data: activeShift } = useQuery({
    queryKey: ['my-active-shift'],
    queryFn: async () => (await api.get('/attendance/my-active-shift')).data,
    refetchInterval: 3000
  });

  const checkoutMutation = useMutation({
    mutationFn: (activityId: string) => api.post(`/attendance/activity/${activityId}/checkout`, {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-active-shift'] });
      queryClient.invalidateQueries({ queryKey: ['my-registrations'] });
      queryClient.invalidateQueries({ queryKey: ['my-certificates'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
      queryClient.invalidateQueries({ queryKey: ['admin-activities'] });
    }
  });

  const checkinMutation = useMutation({
    mutationFn: ({ activityId, code }: { activityId: string; code?: string }) =>
      api.post(`/attendance/activity/${activityId}/checkin`, { passcode: code, method: '1-CLICK' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-active-shift'] });
      queryClient.invalidateQueries({ queryKey: ['my-registrations'] });
      queryClient.invalidateQueries({ queryKey: ['activities'] });
    }
  });

  const totalHours = certificates?.reduce((acc: number, c: any) => c.status === 'ISSUED' ? acc + (c.hours || 0) : acc, 0) || 0;

  return {
    recommendations,
    loadingRecs,
    registrations,
    loadingRegs,
    certificates,
    loadingCerts,
    groups,
    loadingGroups,
    activeShift,
    totalHours,
    checkin: (activityId: string, code?: string) => checkinMutation.mutate({ activityId, code }),
    checkout: (activityId: string) => checkoutMutation.mutate(activityId),
    isCheckingIn: checkinMutation.isPending,
    isCheckingOut: checkoutMutation.isPending
  };
}
