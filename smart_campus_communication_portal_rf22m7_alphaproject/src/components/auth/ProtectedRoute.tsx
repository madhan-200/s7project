import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import Onboarding from '../../pages/Onboarding';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user } = useAuthStore();

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // If user is authenticated but has no profile, show Onboarding
  if (!user.profile) {
    return <Onboarding />;
  }

  // Otherwise, show the requested content
  return <>{children}</>;
};

export default ProtectedRoute;
