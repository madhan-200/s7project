import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { client as supabase } from '../lib/supabase';
import { useAuthStore } from '../store/authStore';
import { Atom, User, Phone, Building, GraduationCap, Hash, Car } from 'lucide-react';
import { User as UserType } from '../types';

const profileSchema = z.object({
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().optional(),
  department: z.string().optional(),
  year: z.coerce.number().optional(),
  section: z.string().optional(),
  employee_id: z.string().optional(),
  vehicle_number: z.string().optional(),
  route: z.string().optional(),
});

type ProfileFormData = z.infer<typeof profileSchema>;

const Onboarding: React.FC = () => {
  const { user, setUser } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user?.profile?.full_name || '',
    },
  });

  const onProfileSubmit = async (data: ProfileFormData) => {
    if (!user) return;
    setIsLoading(true);
    setError(null);

    const profileData = {
      user_id: user.id,
      email: user.email,
      role: user.role,
      ...data,
    };

    const { data: newProfile, error: profileError } = await supabase
      .from('profiles')
      .insert(profileData)
      .select()
      .single();

    if (profileError) {
      setError(profileError.message);
      setIsLoading(false);
    } else if (newProfile) {
      const updatedUser: UserType = { ...user, profile: newProfile };
      setUser(updatedUser);
      // The app will automatically navigate to the dashboard due to the state change
    }
  };

  const renderRoleSpecificFields = () => {
    switch (user?.role) {
      case 'student':
        return (
          <>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Department</label>
                <div className="relative">
                    <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <input {...register('department')} type="text" className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg" placeholder="e.g., Computer Science" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Year</label>
                <div className="relative">
                    <GraduationCap className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <input {...register('year')} type="number" className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg" placeholder="e.g., 3" />
                </div>
              </div>
            </div>
          </>
        );
      case 'faculty':
      case 'hod':
        return (
            <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Employee ID</label>
                <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <input {...register('employee_id')} type="text" className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg" placeholder="Your employee ID" />
                </div>
            </div>
        );
      case 'driver':
        return (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Vehicle Number</label>
                 <div className="relative">
                    <Car className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <input {...register('vehicle_number')} type="text" className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg" placeholder="e.g., KA-01-1234" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Route</label>
                <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <input {...register('route')} type="text" className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg" placeholder="e.g., Route 5" />
                </div>
              </div>
            </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative bg-card/50 backdrop-blur-lg border border-border rounded-2xl shadow-2xl p-8 w-full max-w-lg z-10"
      >
        <div className="text-center mb-8">
          <Atom className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-foreground mb-2">
            One Last Step
          </h1>
          <p className="text-muted-foreground">
            Please complete your profile to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit(onProfileSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Full Name</label>
            <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input {...register('full_name')} type="text" className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg" placeholder="Enter your full name" />
            </div>
            {errors.full_name && <p className="mt-1 text-sm text-red-400">{errors.full_name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Phone Number</label>
            <div className="relative">
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input {...register('phone')} type="tel" className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg" placeholder="Enter your phone number" />
            </div>
          </div>

          {renderRoleSpecificFields()}

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            {isLoading ? 'Saving...' : 'Complete Profile'}
          </motion.button>
        </form>

        {error && <p className="mt-4 text-center text-sm text-red-400">{error}</p>}
      </motion.div>
    </div>
  );
};

export default Onboarding;
