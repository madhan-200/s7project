import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Calendar, CheckCircle, XCircle, Clock, Search, Filter, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import AttendanceRequest from '../components/attendance/AttendanceRequest';
import { format, formatDistanceToNow } from 'date-fns';
import { useAttendance } from '../hooks/useAttendance';
import SkeletonCard from '../components/common/SkeletonCard';

const Attendance: React.FC = () => {
  const { user } = useAuthStore();
  const { requests, isLoading, error, addRequest, updateRequestStatus } = useAttendance();
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  const handleRequestSubmit = async (data: any) => {
    try {
      await addRequest(data);
      setShowRequestModal(false);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };
  
  const handleStatusUpdate = async (id: string, status: 'approved' | 'rejected') => {
    if (!confirm(`Are you sure you want to ${status} this request?`)) return;
    try {
        await updateRequestStatus(id, status);
    } catch (err: any) {
        alert(`Error: ${err.message}`);
    }
  }

  const getStatusInfo = (status: 'pending' | 'approved' | 'rejected') => {
    switch (status) {
      case 'approved': return { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-400/10' };
      case 'rejected': return { icon: XCircle, color: 'text-red-400', bg: 'bg-red-400/10' };
      default: return { icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-400/10' };
    }
  };

  const filteredRecords = requests
    .filter(record => filter === 'all' || record.status === filter)
    .filter(record => record.course?.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const canManage = user?.role === 'faculty' || user?.role === 'hod';

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Attendance</h1>
          <p className="text-muted-foreground">Manage your attendance correction requests.</p>
        </div>
        {user?.role === 'student' && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowRequestModal(true)}
            className="flex items-center space-x-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg shadow-primary/20"
          >
            <Plus className="w-5 h-5" />
            <span>New Request</span>
          </motion.button>
        )}
      </div>

      <div className="bg-card/80 backdrop-blur-sm border border-border p-4 rounded-xl flex flex-col md:flex-row justify-between gap-4">
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search by subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-input border-border rounded-lg focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="w-5 h-5 text-muted-foreground" />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="px-4 py-2 bg-input border-border rounded-lg focus:ring-2 focus:ring-ring"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}
      {error && <div className="text-red-400 flex items-center space-x-2"><AlertCircle/><span>{error}</span></div>}
      
      <motion.div
        variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {!isLoading && filteredRecords.map((record) => {
          const status = getStatusInfo(record.status);
          return (
            <motion.div
              key={record.id}
              variants={{ hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
              className="bg-card/80 backdrop-blur-sm border border-border p-5 rounded-xl shadow-lg flex flex-col"
            >
              <div className="flex-1">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-foreground">{record.course?.name || 'Unknown Subject'}</h3>
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground mt-1">
                      <Calendar className="w-4 h-4" />
                      <span>{format(new Date(record.date), 'MMMM dd, yyyy')}</span>
                    </div>
                  </div>
                  <div className={`px-2 py-1 text-xs font-medium rounded-full flex items-center space-x-1.5 ${status.bg}`}>
                    <status.icon className={`w-4 h-4 ${status.color}`} />
                    <span className={`capitalize ${status.color}`}>{record.status}</span>
                  </div>
                </div>
                <p className="text-sm text-card-foreground mt-2">From: {record.student?.full_name}</p>
                <p className="text-sm text-muted-foreground mt-3">{record.reason}</p>
              </div>
              <div className="text-xs text-muted-foreground/70 mt-4 pt-3 border-t border-border">
                Submitted {formatDistanceToNow(new Date(record.created_at), { addSuffix: true })}
              </div>
              {canManage && record.status === 'pending' && (
                <div className="mt-4 pt-3 border-t border-border flex space-x-2">
                    <button onClick={() => handleStatusUpdate(record.id, 'approved')} className="flex-1 bg-green-500/20 text-green-400 py-2 rounded-lg hover:bg-green-500/30 text-sm">Approve</button>
                    <button onClick={() => handleStatusUpdate(record.id, 'rejected')} className="flex-1 bg-red-500/20 text-red-400 py-2 rounded-lg hover:bg-red-500/30 text-sm">Reject</button>
                </div>
              )}
            </motion.div>
          )
        })}
      </motion.div>

      <AnimatePresence>
        {showRequestModal && (
          <AttendanceRequest
            onClose={() => setShowRequestModal(false)}
            onSubmit={handleRequestSubmit}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Attendance;
