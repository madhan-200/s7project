import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileText, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const materialSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  subject: z.string().min(1, 'Subject is required'),
  year: z.coerce.number().min(1).max(4),
  file: z.any().refine(files => files?.length > 0, 'File is required'),
});

type MaterialFormData = z.infer<typeof materialSchema>;

interface MaterialUploadProps {
  onClose: () => void;
  onSubmit: (data: MaterialFormData) => void;
}

const MaterialUpload: React.FC<MaterialUploadProps> = ({ onClose, onSubmit }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { register, handleSubmit, formState: { errors }, setValue } = useForm<MaterialFormData>({
    resolver: zodResolver(materialSchema),
  });

  const onFormSubmit = async (data: MaterialFormData) => {
    setIsUploading(true);
    await onSubmit({ ...data, file: selectedFile });
    setIsUploading(false);
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setValue('file', event.target.files);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-card border border-border rounded-2xl p-8 w-full max-w-lg shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">Upload Material</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Title</label>
            <input {...register('title')} type="text" className="w-full px-3 py-2 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring" placeholder="e.g., Lecture 1 Notes" />
            {errors.title && <p className="mt-1 text-sm text-red-400">{errors.title.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">Subject</label>
              <select {...register('subject')} className="w-full px-3 py-2 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring">
                <option value="">Select Subject</option>
                <option value="Mathematics">Mathematics</option>
              </select>
              {errors.subject && <p className="mt-1 text-sm text-red-400">{errors.subject.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-2">Year</label>
              <select {...register('year')} className="w-full px-3 py-2 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring">
                <option value="">Select Year</option>
                <option value={1}>1st Year</option>
                <option value={2}>2nd Year</option>
              </select>
              {errors.year && <p className="mt-1 text-sm text-red-400">{errors.year.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">File</label>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <input type="file" onChange={handleFileChange} className="hidden" id="material-upload" />
              <label htmlFor="material-upload" className="cursor-pointer">
                {selectedFile ? (
                  <div className="flex items-center justify-center space-x-2">
                    <FileText className="w-6 h-6 text-primary" />
                    <span className="text-sm text-foreground">{selectedFile.name}</span>
                  </div>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">Click to upload</p>
                  </>
                )}
              </label>
            </div>
            {errors.file && <p className="mt-1 text-sm text-red-400">{errors.file.message}</p>}
          </div>

          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-border text-muted-foreground rounded-lg hover:bg-muted transition-colors">Cancel</button>
            <button type="submit" disabled={isUploading || !selectedFile} className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50">
              {isUploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default MaterialUpload;
