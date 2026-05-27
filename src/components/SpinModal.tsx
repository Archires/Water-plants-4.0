import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

interface SpinModalProps {
  isOpen: boolean;
  type: 'main' | 'special';
  candidates: string[];
  finalResult: { teacherName: string, dateLabel: string } | null;
  onComplete: () => void;
}

export function SpinModal({ isOpen, type, candidates, finalResult, onComplete }: SpinModalProps) {
  const [currentDisplay, setCurrentDisplay] = useState('...');
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (isOpen && candidates.length > 0 && finalResult) {
      setIsDone(false);
      let ticks = 0;
      const maxTicks = 20;
      
      const interval = setInterval(() => {
        ticks++;
        if (ticks < maxTicks) {
           setCurrentDisplay(candidates[Math.floor(Math.random() * candidates.length)]);
        } else {
           clearInterval(interval);
           setCurrentDisplay(finalResult.teacherName);
           setIsDone(true);
           confetti({
             particleCount: 150,
             spread: 70,
             origin: { y: 0.6 },
             colors: ['#4ade80', '#22c55e', '#16a34a']
           });
           setTimeout(() => {
             onComplete();
           }, 2500);
        }
      }, 100); // spin speed
      
      return () => clearInterval(interval);
    }
  }, [isOpen, candidates, finalResult, onComplete]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <AnimatePresence>
        <motion.div
           initial={{ scale: 0.8, opacity: 0 }}
           animate={{ scale: 1, opacity: 1 }}
           exit={{ scale: 0.8, opacity: 0 }}
           className="bg-white dark:bg-gray-800 rounded-3xl p-10 max-w-lg w-full text-center shadow-2xl relative overflow-hidden"
        >
          {/* Decorative Background */}
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-emerald-100 dark:bg-emerald-900/30 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-teal-100 dark:bg-teal-900/30 rounded-full blur-3xl opacity-50"></div>

          <h3 className="text-xl font-medium text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wide">
            {type === 'main' ? 'Quay lịch chính' : 'Quay lịch đặc biệt (14-18)'}
          </h3>
          
          <div className="h-32 flex flex-col items-center justify-center relative">
            <motion.div 
               key={currentDisplay}
               initial={{ y: 20, opacity: 0 }}
               animate={{ y: 0, opacity: 1 }}
               exit={{ y: -20, opacity: 0 }}
               transition={{ duration: 0.15 }}
               className={`text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-500`}
            >
               {currentDisplay}
            </motion.div>
          </div>

          <div className="mt-4 text-lg text-gray-600 dark:text-gray-300 font-medium">
             {isDone ? `Ngày nhận: ${finalResult?.dateLabel}` : 'Đang chọn...'}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
