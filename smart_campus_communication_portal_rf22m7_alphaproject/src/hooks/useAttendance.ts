import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { client as supabase } from '../lib/supabase';
import { createFilePath } from '../lib/utils';
import { AttendanceRequest } from '../types';

export const useAttendance = () => {
  const { user } = useAuthStore();
  const [requests, setRequests] = useState<AttendanceRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRequests = useCallback(async () => {
    if (!user) return;
    setIsLoading(true);
    setError(null);
    
    let query = supabase.from('attendance_requests').select(`*, student:student_id(*), course:course_id(*)`);

    if (user.role === 'student') {
      query = query.eq('student_id', user.id);
    } else if (user.role === 'faculty' || user.role === 'hod') {
      // Faculty/HOD can see all requests for now. This could be scoped by department.
    } else {
        setRequests([]);
        setIsLoading(false);
        return;
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
      console.error("Error fetching attendance requests:", error);
    } else {
      setRequests(data as any);
    }
    setIsLoading(false);
  }, [user]);

  const addRequest = async (formData: { subject: string; date: string; reason: string; proof?: File | null; }) => {
    if (!user) throw new Error("User not authenticated.");

    let proofUrl: string | undefined = undefined;
    if (formData.proof) {
      const filePath = createFilePath(formData.proof, 'attendance_proofs', user.id);
      const { error: uploadError } = await supabase.storage.from('attendance_proofs').upload(filePath, formData.proof);
      if (uploadError) throw new Error(`Failed to upload proof: ${uploadError.message}`);
      const { data: urlData } = supabase.storage.from('attendance_proofs').getPublicUrl(filePath);
      proofUrl = urlData.publicUrl;
    }

    const { error: insertError } = await supabase.from('attendance_requests').insert({
      student_id: user.id,
      course_id: formData.subject, // Assuming subject is course_id for now
      date: formData.date,
      reason: formData.reason,
      proofs: proofUrl ? [proofUrl] : undefined,
      status: 'pending',
    });

    if (insertError) throw new Error(`Failed to create request: ${insertError.message}`);
    
    fetchRequests(); // Refetch to show the new request
  };
  
  const updateRequestStatus = async (requestId: string, status: 'approved' | 'rejected') => {
    if (!user || (user.role !== 'faculty' && user.role !== 'hod')) {
        throw new Error("Permission denied.");
    }
    const { error } = await supabase
        .from('attendance_requests')
        .update({ status, reviewer_id: user.id })
        .eq('id', requestId);

    if (error) throw new Error(`Failed to update status: ${error.message}`);
    
    fetchRequests();
  };


  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return { requests, isLoading, error, addRequest, updateRequestStatus };
};
