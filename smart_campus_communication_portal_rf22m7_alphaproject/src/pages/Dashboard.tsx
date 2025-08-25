import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { faker } from '@faker-js/faker';
import { useDashboardStats } from '../hooks/useDashboardStats';
import SkeletonCard from '../components/common/SkeletonCard';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

const Dashboard: React.FC = () => {
  const { user } = useAuthStore();
  const { stats, isLoading } = useDashboardStats();

  const quickActions = [
    { title: 'New Message', description: 'Start a new conversation' },
    { title: 'View Schedule', description: 'Check your daily schedule' },
    { title: 'Campus News', description: 'Latest updates and events' },
  ];
  const recentActivity = Array.from({ length: 3 }, () => ({
    title: faker.lorem.sentence({min: 3, max: 5}),
    time: faker.date.recent({days: 1}).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'}),
    type: faker.helpers.arrayElement(['message', 'material', 'attendance'])
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">
          Welcome back, {user?.profile.full_name?.split(' ')[0]}!
        </h1>
        <p className="text-muted-foreground">Here's your portal at a glance.</p>
      </div>

      {/* Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {isLoading ? (
          Array.from({ length: 4 }).map((_, index) => <SkeletonCard key={index} />)
        ) : (
          stats.map((stat) => (
            <motion.div
              key={stat.label}
              variants={itemVariants}
              className="bg-card/80 backdrop-blur-sm border border-border p-6 rounded-2xl shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg bg-muted`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <p className="text-3xl font-bold text-foreground">{stat.value}</p>
              </div>
              <p className="text-sm font-medium text-muted-foreground mb-2">{stat.label}</p>
              <div className="w-full bg-muted rounded-full h-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${stat.progress}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className={`h-2 rounded-full ${stat.color.replace('text', 'bg')}`}
                />
              </div>
            </motion.div>
          ))
        )}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions */}
        <motion.div variants={itemVariants} className="lg:col-span-2 bg-card/80 backdrop-blur-sm border border-border p-6 rounded-2xl shadow-lg">
          <h2 className="text-xl font-semibold text-foreground mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickActions.map(action => (
              <motion.div key={action.title} whileHover={{ y: -5 }} className="bg-muted/50 p-4 rounded-lg text-left hover:bg-muted transition-colors cursor-pointer">
                <h3 className="font-semibold text-foreground">{action.title}</h3>
                <p className="text-sm text-muted-foreground">{action.description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants} className="bg-card/80 backdrop-blur-sm border border-border p-6 rounded-2xl shadow-lg">
          <h2 className="text-xl font-semibold text-foreground mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.map((activity, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 bg-muted/50 rounded-lg">
                <div className={`w-2 h-2 rounded-full ${
                  activity.type === 'message' ? 'bg-blue-400' : activity.type === 'material' ? 'bg-purple-400' : 'bg-green-400'
                }`}></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-card-foreground">{activity.title}</p>
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
