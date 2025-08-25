import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { client as supabase } from '../lib/supabase';
import { TransportRequest } from '../types';

export const useTransport = () => {
  const { user } = useAuthStore();
  const [requests, setRequests] = useState<TransportRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);

    let query = supabase.from('pickup_requests').select(`*, student:student_id(*), driver:driver_id(*)`);
    
    if (user.role === 'student') {
      query = query.eq('student_id', user.id);
    } else if (user.role === 'driver') {
      // A driver sees requests on their route or all open requests
      // This logic can be refined based on `transport_routes` table
      query = query.in('status', ['open', 'accepted']);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setRequests(data as any);
    }
    setIsLoading(false);
  }, [user]);

  const addRequest = async (formData: { message: string, route_id: string }) => {
    if (!user || user.role !== 'student') throw new Error("Only students can make requests.");

    const { error } = await supabase.from('pickup_requests').insert({
      student_id: user.id,
      message: formData.message,
      route_id: formData.route_id, // Assuming a route is selected
      status: 'open',
    });

    if (error) throw new Error(`Failed to create request: ${error.message}`);
    
    fetchRequests();
  };

  const updateRequestStatus = async (requestId: string, status: 'accepted' | 'done' | 'cancelled') => {
    if (!user || user.role !== 'driver') throw new Error("Permission denied.");

    const { error } = await supabase
      .from('pickup_requests')
      .update({ status, driver_id: user.id })
      .eq('id', requestId);

    if (error) throw new Error(`Failed to update status: ${error.message}`);
    
    fetchRequests();
  };

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return { requests, isLoading, error, addRequest, updateRequestStatus };
};
