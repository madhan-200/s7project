import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Clock, X, Truck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const transportSchema = z.object({
  pickup_location: z.string().min(1, 'Pickup location is required'),
  destination: z.string().min(1, 'Destination is required'),
  requested_time: z.string().min(1, 'Time is required'),
  notes: z.string().optional(),
});

type TransportFormData = z.infer<typeof transportSchema>;

interface TransportRequestProps {
  onClose: () => void;
  onSubmit: (data: TransportFormData) => void;
}

const TransportRequest: React.FC<TransportRequestProps> = ({ onClose, onSubmit }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm<TransportFormData>({
    resolver: zodResolver(transportSchema),
  });

  const onFormSubmit = async (data: TransportFormData) => {
    setIsSubmitting(true);
    await onSubmit(data);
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
          <div className="flex items-center space-x-2">
            <Truck className="w-6 h-6 text-primary" />
            <h2 className="text-xl font-bold text-foreground">New Transport Request</h2>
          </div>
          <button onClick={onClose} className="p-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Pickup Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input {...register('pickup_location')} type="text" className="w-full pl-10 pr-3 py-2 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring" />
            </div>
            {errors.pickup_location && <p className="mt-1 text-sm text-red-400">{errors.pickup_location.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Destination</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input {...register('destination')} type="text" className="w-full pl-10 pr-3 py-2 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring" />
            </div>
            {errors.destination && <p className="mt-1 text-sm text-red-400">{errors.destination.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Requested Time</label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <input {...register('requested_time')} type="datetime-local" className="w-full pl-10 pr-3 py-2 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring" />
            </div>
            {errors.requested_time && <p className="mt-1 text-sm text-red-400">{errors.requested_time.message}</p>}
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

export default TransportRequest;
