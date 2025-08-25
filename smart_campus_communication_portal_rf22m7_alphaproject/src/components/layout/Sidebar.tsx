import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard,
  MessageSquare, 
  CalendarCheck, 
  BookOpen, 
  Truck, 
  Users, 
  BarChart3,
  Settings,
  LogOut,
  Atom
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { client as supabase } from '../../lib/supabase';

interface SidebarProps {
  isSidebarOpen: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isSidebarOpen }) => {
  const location = useLocation();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    logout();
  };

  const getMenuItems = () => {
    const baseItems = [
      { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
      { icon: MessageSquare, label: 'Messages', path: '/messages' },
      { icon: CalendarCheck, label: 'Attendance', path: '/attendance' },
      { icon: BookOpen, label: 'Materials', path: '/materials' },
    ];

    switch (user?.role) {
      case 'student':
        return [
          ...baseItems,
          { icon: Truck, label: 'Transport', path: '/transport' },
        ];
      case 'faculty':
      case 'hod':
        return [
          ...baseItems,
          { icon: Users, label: 'Students', path: '/students' },
          { icon: BarChart3, label: 'Analytics', path: '/analytics' },
        ];
      case 'driver':
        return [
          { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
          { icon: MessageSquare, label: 'Messages', path: '/messages' },
          { icon: Truck, label: 'Requests', path: '/transport-requests' },
        ];
      default:
        return baseItems;
    }
  };

  const menuItems = getMenuItems();

  const sidebarVariants = {
    open: { width: 280, transition: { type: 'spring', stiffness: 100, damping: 20 } },
    closed: { width: 80, transition: { type: 'spring', stiffness: 100, damping: 20 } },
  };

  const itemVariants = {
    open: { opacity: 1, x: 0, transition: { duration: 0.2 } },
    closed: { opacity: 0, x: -10, transition: { duration: 0.1 } },
  };

  return (
    <motion.div
      variants={sidebarVariants}
      animate={isSidebarOpen ? 'open' : 'closed'}
      className="bg-card h-screen flex flex-col justify-between border-r border-border"
    >
      <div>
        {/* Header */}
        <div className="flex items-center justify-center h-20 border-b border-border">
          <motion.div animate={{ rotate: isSidebarOpen ? 0 : 360 }} transition={{ duration: 0.5 }}>
            <Atom className="w-8 h-8 text-primary" />
          </motion.div>
          <motion.h1 
            variants={itemVariants}
            className="text-xl font-bold ml-2 text-foreground"
          >
            Campus
          </motion.h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link key={item.path} to={item.path}>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className={`flex items-center h-12 rounded-lg transition-colors relative ${
                    isActive ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-muted/50 hover:text-foreground'
                  }`}
                >
                  {isActive && <motion.div layoutId="active-pill" className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />}
                  <div className="w-20 flex items-center justify-center">
                    <item.icon className="w-6 h-6" />
                  </div>
                  <motion.span variants={itemVariants} className="font-semibold">
                    {item.label}
                  </motion.span>
                </motion.div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Footer */}
      <div className="px-4 py-6 border-t border-border space-y-2">
        <Link to="/settings">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center h-12 rounded-lg text-muted-foreground hover:bg-muted/50 hover:text-foreground"
          >
            <div className="w-20 flex items-center justify-center">
              <Settings className="w-6 h-6" />
            </div>
            <motion.span variants={itemVariants} className="font-semibold">
              Settings
            </motion.span>
          </motion.div>
        </Link>
        <button onClick={handleLogout} className="w-full">
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="flex items-center h-12 rounded-lg text-muted-foreground hover:bg-muted/50 hover:text-destructive"
          >
            <div className="w-20 flex items-center justify-center">
              <LogOut className="w-6 h-6" />
            </div>
            <motion.span variants={itemVariants} className="font-semibold">
              Logout
            </motion.span>
          </motion.div>
        </button>
      </div>
    </motion.div>
  );
};

export default Sidebar;
