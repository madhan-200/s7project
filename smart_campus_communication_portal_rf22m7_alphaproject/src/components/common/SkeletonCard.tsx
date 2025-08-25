import React from 'react';
import { motion } from 'framer-motion';

const SkeletonCard: React.FC = () => {
  return (
    <motion.div
      className="bg-card/80 backdrop-blur-sm border border-border p-6 rounded-2xl shadow-lg"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-3 rounded-lg bg-muted animate-pulse">
            <div className="w-6 h-6 bg-muted-foreground/30 rounded"></div>
        </div>
        <div className="w-12 h-9 bg-muted-foreground/30 rounded-md animate-pulse"></div>
      </div>
      <div className="w-3/4 h-4 bg-muted-foreground/30 rounded-md animate-pulse mb-2"></div>
      <div className="w-full bg-muted rounded-full h-2 animate-pulse mt-4">
      </div>
    </motion.div>
  );
};

export default SkeletonCard;
