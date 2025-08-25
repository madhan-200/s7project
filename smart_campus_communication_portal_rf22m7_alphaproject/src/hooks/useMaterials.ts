import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { client as supabase } from '../lib/supabase';
import { createFilePath } from '../lib/utils';
import { Material } from '../types';

export const useMaterials = () => {
  const { user } = useAuthStore();
  const [materials, setMaterials] = useState<Material[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMaterials = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    const { data, error } = await supabase
      .from('materials')
      .select(`*, uploader:faculty_id(*), course:course_id(*)`)
      .order('created_at', { ascending: false });

    if (error) {
      setError(error.message);
      console.error("Error fetching materials:", error);
    } else {
      setMaterials(data as any);
    }
    setIsLoading(false);
  }, []);

  const addMaterial = async (formData: { title: string; subject: string; file: File; }) => {
    if (!user || (user.role !== 'faculty' && user.role !== 'hod')) {
      throw new Error("Permission denied.");
    }

    const filePath = createFilePath(formData.file, 'materials', user.id);
    const { error: uploadError } = await supabase.storage.from('materials').upload(filePath, formData.file);
    if (uploadError) throw new Error(`Failed to upload file: ${uploadError.message}`);
    
    const { data: urlData } = supabase.storage.from('materials').getPublicUrl(filePath);

    const { error: insertError } = await supabase.from('materials').insert({
      faculty_id: user.id,
      course_id: formData.subject, // Assuming subject is course_id
      title: formData.title,
      file_url: urlData.publicUrl,
      file_type: formData.file.type,
      file_size: formData.file.size,
    });

    if (insertError) throw new Error(`Failed to add material: ${insertError.message}`);
    
    fetchMaterials();
  };

  const downloadMaterial = async (fileUrl: string) => {
    try {
        const response = await fetch(fileUrl);
        const blob = await response.blob();
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = fileUrl.split('/').pop() || 'download';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error('Error downloading file:', error);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [fetchMaterials]);

  return { materials, isLoading, error, addMaterial, downloadMaterial };
};
