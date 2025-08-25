import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { client as supabase } from '../lib/supabase';
import { MessageSquare, CalendarCheck, BookOpen, Truck, Users, TrendingUp } from 'lucide-react';

export interface Stat {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
  progress: number;
}

export const useDashboardStats = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<Stat[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);

    try {
      let fetchedStats: Stat[] = [];

      if (user.role === 'student') {
        const { count: unreadMessages } = await supabase.from('messages').select('*', { count: 'exact', head: true }).eq('audience', user.id).is('read_at', null);
        const { count: pendingAttendance } = await supabase.from('attendance_requests').select('*', { count: 'exact', head: true }).eq('student_id', user.id).eq('status', 'pending');
        const { count: newMaterials } = await supabase.from('materials').select('*', { count: 'exact', head: true }); // Simplified for now
        const { count: activeTransport } = await supabase.from('pickup_requests').select('*', { count: 'exact', head: true }).eq('student_id', user.id).in('status', ['open', 'accepted']);
        
        fetchedStats = [
          { icon: MessageSquare, label: 'Unread Messages', value: unreadMessages ?? 0, color: 'text-blue-400', progress: (unreadMessages ?? 0) * 10 },
          { icon: CalendarCheck, label: 'Pending Requests', value: pendingAttendance ?? 0, color: 'text-yellow-400', progress: (pendingAttendance ?? 0) * 25 },
          { icon: BookOpen, label: 'New Materials', value: newMaterials ?? 0, color: 'text-purple-400', progress: (newMaterials ?? 0) * 5 },
          { icon: Truck, label: 'Active Transport', value: activeTransport ?? 0, color: 'text-orange-400', progress: (activeTransport ?? 0) * 50 },
        ];
      } else if (user.role === 'faculty' || user.role === 'hod') {
        const { count: pendingRequests } = await supabase.from('attendance_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending');
        const { count: totalMaterials } = await supabase.from('materials').select('*', { count: 'exact', head: true }).eq('faculty_id', user.id);
        const { count: totalStudents } = await supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student');

        fetchedStats = [
            { icon: MessageSquare, label: 'New Messages', value: 12, color: 'text-blue-400', progress: 60 }, // Mocked as message logic is complex
            { icon: CalendarCheck, label: 'Pending Approvals', value: pendingRequests ?? 0, color: 'text-red-400', progress: (pendingRequests ?? 0) * 5 },
            { icon: BookOpen, label: 'Materials Uploaded', value: totalMaterials ?? 0, color: 'text-purple-400', progress: (totalMaterials ?? 0) * 5 },
            { icon: Users, label: 'Total Students', value: totalStudents ?? 0, color: 'text-green-400', progress: (totalStudents ?? 0) },
        ];
      } else if (user.role === 'driver') {
        const { count: pendingRequests } = await supabase.from('pickup_requests').select('*', { count: 'exact', head: true }).eq('status', 'open');
        const { count: todaysTrips } = await supabase.from('pickup_requests').select('*', { count: 'exact', head: true }).eq('driver_id', user.id).gte('created_at', new Date().toISOString().slice(0, 10));

        fetchedStats = [
            { icon: MessageSquare, label: 'New Messages', value: 8, color: 'text-blue-400', progress: 40 }, // Mocked
            { icon: Truck, label: 'Pending Requests', value: pendingRequests ?? 0, color: 'text-orange-400', progress: (pendingRequests ?? 0) * 10 },
            { icon: CalendarCheck, label: 'Today\'s Trips', value: todaysTrips ?? 0, color: 'text-green-400', progress: (todaysTrips ?? 0) * 10 },
            { icon: TrendingUp, label: 'Completed Trips', value: 24, color: 'text-purple-400', progress: 80 }, // Mocked
        ];
      }
      setStats(fetchedStats);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
      setStats([]);
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  return { stats, isLoading, refetch: fetchStats };
};
