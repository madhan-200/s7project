import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, Download, FileText, AlertCircle } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import MaterialUpload from '../components/materials/MaterialUpload';
import { formatDistanceToNow } from 'date-fns';
import { useMaterials } from '../hooks/useMaterials';
import SkeletonCard from '../components/common/SkeletonCard';

const Materials: React.FC = () => {
  const { user } = useAuthStore();
  const { materials, isLoading, error, addMaterial, downloadMaterial } = useMaterials();
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const handleUploadSubmit = async (data: any) => {
    try {
      await addMaterial(data);
      setShowUploadModal(false);
    } catch (err: any) {
      alert(`Error: ${err.message}`);
    }
  };

  const getFileIcon = (fileType?: string) => {
    if (fileType?.includes('pdf')) return <FileText className="w-8 h-8 text-red-400" />;
    if (fileType?.includes('word')) return <FileText className="w-8 h-8 text-blue-400" />;
    if (fileType?.includes('presentation')) return <FileText className="w-8 h-8 text-orange-400" />;
    return <FileText className="w-8 h-8 text-muted-foreground" />;
  };

  const filteredMaterials = materials.filter(material =>
    material.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    material.course?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Study Materials</h1>
          <p className="text-muted-foreground">Access materials shared by faculty.</p>
        </div>
        {(user?.role === 'faculty' || user?.role === 'hod') && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowUploadModal(true)}
            className="flex items-center space-x-2 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg shadow-primary/20"
          >
            <Plus className="w-5 h-5" />
            <span>Upload Material</span>
          </motion.button>
        )}
      </div>

      <div className="bg-card/80 backdrop-blur-sm border border-border p-4 rounded-xl">
        <div className="relative w-full md:w-1/3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <input
            type="text"
            placeholder="Search by title or subject..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-input border-border rounded-lg focus:ring-2 focus:ring-ring"
          />
        </div>
      </div>
      
      {isLoading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}
      {error && <div className="text-red-400 flex items-center space-x-2"><AlertCircle/><span>{error}</span></div>}

      <motion.div
        variants={{ visible: { transition: { staggerChildren: 0.05 } } }}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {!isLoading && filteredMaterials.map((material) => (
          <motion.div
            key={material.id}
            variants={{ hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } }}
            className="bg-card/80 backdrop-blur-sm border border-border p-5 rounded-xl shadow-lg flex flex-col"
          >
            <div className="flex items-start space-x-4">
              {getFileIcon(material.file_type)}
              <div className="flex-1">
                <p className="text-sm text-muted-foreground">{material.course?.name || 'General'}</p>
                <h3 className="font-bold text-foreground leading-tight">{material.title}</h3>
              </div>
            </div>
            <div className="text-xs text-muted-foreground mt-3">
              <p>By {material.uploader?.full_name}</p>
              <p>{formatDistanceToNow(new Date(material.created_at), { addSuffix: true })}</p>
            </div>
            <div className="mt-4 pt-4 border-t border-border flex justify-between items-center">
              <p className="text-sm font-medium text-muted-foreground">
                {material.file_size ? `${(material.file_size / 1024 / 1024).toFixed(2)} MB` : ''}
              </p>
              <button onClick={() => downloadMaterial(material.file_url)} className="flex items-center space-x-2 text-primary/80 hover:text-primary text-sm font-semibold">
                <Download className="w-4 h-4" />
                <span>Download</span>
              </button>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <AnimatePresence>
        {showUploadModal && (
          <MaterialUpload
            onClose={() => setShowUploadModal(false)}
            onSubmit={handleUploadSubmit}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Materials;
