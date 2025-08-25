import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, Mail, Lock, User, Phone, Building, Atom } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { client as supabase } from '../../lib/supabase';
import { useAuthStore } from '../../store/authStore';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const signupSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  full_name: z.string().min(2, 'Full name must be at least 2 characters'),
  role: z.enum(['student', 'faculty', 'mentor', 'hod', 'driver']),
  phone: z.string().optional(),
  department: z.string().optional(),
  year: z.coerce.number().optional(),
  section: z.string().optional(),
  employee_id: z.string().optional(),
  vehicle_number: z.string().optional(),
  route: z.string().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;
type SignupFormData = z.infer<typeof signupSchema>;

const AuthForm: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setUser } = useAuthStore();

  const loginForm = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });
  const signupForm = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: { role: 'student' },
  });

  const onLoginSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);
    const { error } = await supabase.auth.signInWithPassword(data);
    if (error) setError(error.message);
    setIsLoading(false);
  };

  const onSignupSubmit = async (data: SignupFormData) => {
    setIsLoading(true);
    setError(null);
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          role: data.role,
        },
      },
    });

    if (authError) {
      setError(authError.message);
      setIsLoading(false);
      return;
    }

    if (authData.user) {
      const { error: profileError } = await supabase.from('profiles').insert({
        id: authData.user.id,
        email: data.email,
        full_name: data.full_name,
        role: data.role,
        phone: data.phone,
        department: data.department,
        year: data.year,
        section: data.section,
        employee_id: data.employee_id,
        vehicle_number: data.vehicle_number,
        route: data.route,
      });

      if (profileError) {
        setError(profileError.message);
      } else {
        alert('Signup successful! Please check your email to verify your account.');
        setIsLogin(true); // Switch to login view
      }
    }
    setIsLoading(false);
  };

  const selectedRole = signupForm.watch('role');

  const formVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
    exit: { opacity: 0, y: -20, transition: { duration: 0.3 } },
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-background z-0"></div>
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="relative bg-card/50 backdrop-blur-lg border border-border rounded-2xl shadow-2xl p-8 w-full max-w-md z-10"
      >
        <div className="text-center mb-8">
          <Atom className="w-12 h-12 text-primary mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Campus Portal
          </h1>
          <p className="text-muted-foreground">
            {isLogin ? 'Welcome back!' : 'Create your account'}
          </p>
        </div>

        <AnimatePresence mode="wait">
          {isLogin ? (
            <motion.form key="login" variants={formVariants} initial="hidden" animate="visible" exit="exit" onSubmit={loginForm.handleSubmit(onLoginSubmit)} className="space-y-6">
              {/* Login fields */}
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <input {...loginForm.register('email')} type="email" className="w-full pl-10 pr-4 py-3 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring" placeholder="Enter your email" />
                </div>
                {loginForm.formState.errors.email && <p className="mt-1 text-sm text-red-400">{loginForm.formState.errors.email.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                  <input {...loginForm.register('password')} type={showPassword ? 'text' : 'password'} className="w-full pl-10 pr-12 py-3 bg-input border border-border rounded-lg focus:ring-2 focus:ring-ring" placeholder="Enter your password" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {loginForm.formState.errors.password && <p className="mt-1 text-sm text-red-400">{loginForm.formState.errors.password.message}</p>}
              </div>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={isLoading} className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background transition-colors disabled:opacity-50">
                {isLoading ? 'Signing in...' : 'Sign In'}
              </motion.button>
            </motion.form>
          ) : (
            <motion.form key="signup" variants={formVariants} initial="hidden" animate="visible" exit="exit" onSubmit={signupForm.handleSubmit(onSignupSubmit)} className="space-y-4">
              {/* Signup fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Full Name</label>
                  <input {...signupForm.register('full_name')} type="text" className="w-full px-4 py-3 bg-input border border-border rounded-lg" placeholder="Full name" />
                  {signupForm.formState.errors.full_name && <p className="mt-1 text-sm text-red-400">{signupForm.formState.errors.full_name.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-muted-foreground mb-2">Role</label>
                  <select {...signupForm.register('role')} className="w-full px-4 py-3 bg-input border border-border rounded-lg">
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="mentor">Mentor</option>
                    <option value="hod">HOD</option>
                    <option value="driver">Driver</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Email</label>
                <input {...signupForm.register('email')} type="email" className="w-full px-4 py-3 bg-input border border-border rounded-lg" placeholder="Email" />
                {signupForm.formState.errors.email && <p className="mt-1 text-sm text-red-400">{signupForm.formState.errors.email.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-muted-foreground mb-2">Password</label>
                <div className="relative">
                  <input {...signupForm.register('password')} type={showPassword ? 'text' : 'password'} className="w-full px-4 py-3 bg-input border border-border rounded-lg" placeholder="Password" />
                  <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {signupForm.formState.errors.password && <p className="mt-1 text-sm text-red-400">{signupForm.formState.errors.password.message}</p>}
              </div>
              {/* Role-specific fields can be added here */}
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={isLoading} className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50">
                {isLoading ? 'Creating account...' : 'Create Account'}
              </motion.button>
            </motion.form>
          )}
        </AnimatePresence>
        
        {error && <p className="mt-4 text-center text-sm text-red-400">{error}</p>}

        <div className="mt-6 text-center">
          <button onClick={() => { setIsLogin(!isLogin); setError(null); }} className="text-primary/80 hover:text-primary font-medium">
            {isLogin ? "Don't have an account? Sign up" : 'Already have an account? Sign in'}
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthForm;
