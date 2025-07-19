import React from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';

interface SharedImageProps {}

const SharedImage: React.FC<SharedImageProps> = () => {
  return (
    <div
      className="hidden sm:block w-full flex-1 min-w-0"
    >
      <motion.div
        layout
        className="relative w-full h-full min-h-[200px] rounded-xl shadow-[0px_0px_30px_0px_rgba(0,0,0,0.2)] overflow-hidden"
        transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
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
    </div>
  );
};

export default SharedImage; 