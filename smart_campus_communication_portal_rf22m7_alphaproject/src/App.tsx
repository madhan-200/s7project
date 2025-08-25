import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import { client as supabase, supabaseConnected } from './lib/supabase';
import AuthForm from './components/auth/AuthForm';
import DashboardLayout from './components/layout/DashboardLayout';
import Dashboard from './pages/Dashboard';
import Messages from './pages/Messages';
import Attendance from './pages/Attendance';
import Materials from './pages/Materials';
import Transport from './pages/Transport';
import Onboarding from './pages/Onboarding';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { User } from './types';
import { motion } from 'framer-motion';

function App() {
  const { user, setUser, isLoading, setLoading } = useAuthStore();

  useEffect(() => {
    setLoading(true);
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          const { data: profileData, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', session.user.id)
            .single();
            
          if (error && error.code !== 'PGRST116') { // PGRST116: 0 rows
            console.error('Error fetching profile:', error);
            setUser(null);
          } else if (profileData) {
            const userWithProfile: User = {
              id: session.user.id,
              email: session.user.email!,
              role: profileData.role,
              profile: profileData,
            };
            setUser(userWithProfile);
          } else {
             // User is authenticated but has no profile, needs onboarding
            const newUser: User = {
              id: session.user.id,
              email: session.user.email!,
              role: session.user.user_metadata.role || 'student',
            };
            setUser(newUser);
          }
        } else {
          setUser(null);
        }
        setLoading(false);
      }
    );

    if (!supabaseConnected) {
      console.log('No active Supabase connection. Setting up mock user.');
      setTimeout(() => {
        if (!useAuthStore.getState().user) {
            const demoUser: User = {
                id: 'demo-user-123',
                email: 'student@campus.edu',
                role: 'student',
                profile: {
                  id: 'profile-123',
                  user_id: 'demo-user-123',
                  full_name: 'Alex Johnson',
                  phone: '+1234567890',
                  department: 'Computer Science',
                  year: 3,
                  section: 'A',
                  created_at: new Date().toISOString(),
                  updated_at: new Date().toISOString(),
                  role: 'student',
                  email: 'student@campus.edu',
                },
              };
            setUser(demoUser);
        }
        setLoading(false);
      }, 500);
    }

    return () => {
      subscription.unsubscribe();
    };
  }, [setUser, setLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
          className="w-16 h-16 rounded-full bg-primary"
        />
      </div>
    );
  }

  return (
    <Router>
      <Routes>
        <Route path="/auth" element={user ? <Navigate to="/" replace /> : <AuthForm />} />
        <Route path="/*" element={
          <ProtectedRoute>
            <DashboardLayout>
              <Routes>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/messages" element={<Messages />} />
                <Route path="/attendance" element={<Attendance />} />
                <Route path="/materials" element={<Materials />} />
                <Route path="/transport" element={<Transport />} />
                <Route path="/students" element={<div className="p-6">Students Page - Coming Soon</div>} />
                <Route path="/analytics" element={<div className="p-6">Analytics Page - Coming Soon</div>} />
                <Route path="/transport-requests" element={<Transport />} />
                <Route path="/settings" element={<div className="p-6">Settings Page - Coming Soon</div>} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </DashboardLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}

export default App;
