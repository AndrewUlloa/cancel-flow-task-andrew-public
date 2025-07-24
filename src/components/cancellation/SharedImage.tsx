import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';

// Portal 2.0-style Animation Configurations
const PortalAnimations = {
  spring: {
    type: "spring" as const,
    damping: 20,
    stiffness: 300,
    mass: 0.8,
  },
  smooth: {
    type: "tween" as const,
    duration: 0.4,
    ease: [0.25, 0.1, 0.25, 1] as const,
  },
  gentle: {
    type: "spring" as const,
    damping: 25,
    stiffness: 200,
    mass: 1,
  },
} as const;

// Portal ID Generator
const createPortalId = (component: string, identifier: string | number) => 
  `portal-${component}-${identifier}`;

interface SharedImageProps {
  view?: string;
  className?: string;
}

const SharedImage: React.FC<SharedImageProps> = ({ 
  view = 'default',
  className = ''
}) => {
  return (
    <div
      className={`hidden sm:block w-full flex-1 min-w-0 ${className}`}
    >
      <motion.div
        layoutId={createPortalId('shared-image', 'main')}
        className="relative w-full h-full min-h-[200px] rounded-xl shadow-[0px_0px_30px_0px_rgba(0,0,0,0.2)] overflow-hidden"
        transition={PortalAnimations.spring}
        initial={{ opacity: 0, scale: 0.95, borderRadius: 12 }}
        animate={{ 
          opacity: 1, 
          scale: 1,
          borderRadius: view === 'completion' ? 16 : 12,
        }}
        exit={{ opacity: 0, scale: 0.95 }}
        whileHover={{ 
          scale: 1.02,
          transition: PortalAnimations.gentle 
        }}
      >
        <motion.div
          layoutId={createPortalId('shared-image-content', 'empire-state')}
          transition={PortalAnimations.smooth}
        >
          <Image
            src="https://gb4pqrhxyr1ffqke.public.blob.vercel-storage.com/empire-state-compressed.jpg"
            alt="Empire State Building"
            fill
            sizes="(min-width: 1000px) 45vw, (min-width: 640px) 100vw, 100vw"
            className="object-cover min-w-0"
            priority
            unoptimized
          />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default SharedImage; 