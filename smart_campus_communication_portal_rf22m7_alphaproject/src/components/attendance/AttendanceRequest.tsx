import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Upload, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const attendanceSchema = z.object({
  subject: z.string().min(1, 'Subject is required'),
  date: z.string().min(1, 'Date is required'),
  reason: z.string().min(10, 'Reason must be at least 10 characters'),
  proof: z.any().optional(),
});

type AttendanceFormData = z.infer<typeof attendanceSchema>;

interface AttendanceRequestProps {
  onClose: () => void;
  onSubmit: (data: AttendanceFormData) => void;
}

const AttendanceRequest: React.FC<AttendanceRequestProps> = ({ onClose, onSubmit }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
  });

  const onFormSubmit = async (data: AttendanceFormData) => {
    setIsSubmitting(true);
    await onSubmit({ ...data, proof: selectedFile });
    setIsSubmitting(false);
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
        className="bg-card border border-border rounded-2xl p-8 w-full max-w-md shadow-2xl"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-foreground">New Attendance Request</h2>
          <button onClick={onClose} className="p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Subject</label>
            <select {...register('subject')} className="w-full px-3 py-2 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring">
              <option value="">Select Subject</option>
              <option value="Advanced Algorithms">Advanced Algorithms</option>
              <option value="Quantum Physics">Quantum Physics</option>
              <option value="Machine Learning">Machine Learning</option>
            </select>
            {errors.subject && <p className="mt-1 text-sm text-red-400">{errors.subject.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input {...register('date')} type="date" className="w-full pl-10 pr-3 py-2 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring" />
            </div>
            {errors.date && <p className="mt-1 text-sm text-red-400">{errors.date.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Reason</label>
            <textarea {...register('reason')} rows={3} className="w-full px-3 py-2 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring" placeholder="Explain your absence..." />
            {errors.reason && <p className="mt-1 text-sm text-red-400">{errors.reason.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Proof</label>
            <div className="border-2 border-dashed border-border rounded-lg p-4 text-center">
              <input type="file" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} className="hidden" id="proof-upload" />
              <label htmlFor="proof-upload" className="cursor-pointer">
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">{selectedFile ? selectedFile.name : 'Click to upload'}</p>
              </label>
            </div>
          </div>

          <div className="flex space-x-3 pt-4">
            <button type="button" onClick={onClose} className="flex-1 px-4 py-2 border border-border text-muted-foreground rounded-lg hover:bg-muted transition-colors">Cancel</button>
            <button type="submit" disabled={isSubmitting} className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-50">
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};

export default AttendanceRequest;
