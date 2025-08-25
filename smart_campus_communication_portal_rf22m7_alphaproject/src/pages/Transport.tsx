import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Truck, CheckCircle, XCircle, Clock, MapPin, User, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import TransportRequest from '../components/transport/TransportRequest';
import { format, formatDistanceToNow } from 'date-fns';
import { useTransport } from '../hooks/useTransport';
import SkeletonCard from '../components/common/SkeletonCard';

const Transport: React.FC = () => {
  const { user } = useAuthStore();
  const { requests, isLoading, error, addRequest, updateRequestStatus } = useTransport();
  const [showRequestModal, setShowRequestModal] = useState(false);

  const handleRequestSubmit = async (data: any) => {
    try {
      await addRequest(data);
      setShowRequestModal(false);
    } catch(err: any) {
      alert(`Error: ${err.message}`);
    }
  };
  
  const handleStatusUpdate = async (id: string, status: 'accepted' | 'done' | 'cancelled') => {
    try {
        await updateRequestStatus(id, status);
    } catch(err: any) {
        alert(`Error: ${err.message}`);
    }
  }

  const getStatusInfo = (status: 'open' | 'accepted' | 'done' | 'cancelled') => {
    switch (status) {
      case 'accepted': return { icon: CheckCircle, color: 'text-blue-400', bg: 'bg-blue-400/10' };
      case 'done': return { icon: CheckCircle, color: 'text-green-400', bg: 'bg-green-400/10' };
      case 'cancelled': return { icon: XCircle, color: 'text-red-400', bg: 'bg-red-400/10' };
      default: return { icon: Clock, color: 'text-yellow-400', bg: 'bg-yellow-400/10' };
    }
  };

  const isDriver = user?.role === 'driver';

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Transport</h1>
          <p className="text-muted-foreground">Manage your transport requests.</p>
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
      
      {isLoading && (
        <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}
      {error && <div className="text-red-400 flex items-center space-x-2"><AlertCircle/><span>{error}</span></div>}

      <motion.div
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        {!isLoading && requests.map((request) => {
          const status = getStatusInfo(request.status);
          return (
            <motion.div
              key={request.id}
              variants={{ hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
              className="bg-card/80 backdrop-blur-sm border border-border p-5 rounded-xl shadow-lg"
            >
              <div className="flex flex-col md:flex-row justify-between md:items-center">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2 text-sm font-medium text-foreground">
                    <User className="w-4 h-4" />
                    <span>{request.student?.full_name || 'A Student'}</span>
                  </div>
                  <div className="flex items-center space-x-2 mt-1">
                    <MapPin className="w-4 h-4 text-green-400" />
                    <p className="text-sm text-muted-foreground">{request.message}</p>
                  </div>
                </div>
                <div className="mt-4 md:mt-0 md:ml-6 flex flex-col items-start md:items-end">
                  <div className={`px-2 py-1 text-xs font-medium rounded-full flex items-center space-x-1.5 ${status.bg}`}>
                    <status.icon className={`w-4 h-4 ${status.color}`} />
                    <span className={`capitalize ${status.color}`}>{request.status}</span>
                  </div>
                  <p className="text-xs text-muted-foreground/70 mt-2">
                    Requested {formatDistanceToNow(new Date(request.createdAt), { addSuffix: true })}
                  </p>
                </div>
              </div>
              {isDriver && request.status === 'open' && (
                <div className="mt-4 pt-4 border-t border-border flex space-x-3">
                  <button onClick={() => handleStatusUpdate(request.id, 'accepted')} className="flex-1 bg-green-500/20 text-green-400 py-2 rounded-lg hover:bg-green-500/30">Accept</button>
                  <button onClick={() => handleStatusUpdate(request.id, 'cancelled')} className="flex-1 bg-red-500/20 text-red-400 py-2 rounded-lg hover:bg-red-500/30">Reject</button>
                </div>
              )}
            </motion.div>
          )
        })}
      </motion.div>

      <AnimatePresence>
        {showRequestModal && (
          <TransportRequest
            onClose={() => setShowRequestModal(false)}
            onSubmit={handleRequestSubmit}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Transport;
