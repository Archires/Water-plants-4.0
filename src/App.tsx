import React, { useState, useEffect } from 'react';
import { UploadCard } from './components/UploadCard';
import { ScheduleTable } from './components/ScheduleTable';
import { SpinModal } from './components/SpinModal';
import { useSchedule } from './hooks/useSchedule';
import { exportToExcel, exportToPDF } from './exportUtils';
import { Leaf, Download, FileText, RotateCcw, PlayCircle, PartyPopper } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

export default function App() {
  const {
    state,
    loadMainTeachers,
    loadSpecialTeachers,
    randomizeMain,
    randomizeSpecial,
    resetAll,
    resetSpecial,
    swapMainSlots,
  } = useSchedule();

  const [spinState, setSpinState] = useState<{
    isOpen: boolean;
    type: 'main' | 'special';
    candidates: string[];
    result: { teacherName: string, dateLabel: string } | null;
  }>({
    isOpen: false,
    type: 'main',
    candidates: [],
    result: null
  });

  const [showCompletionPopup, setShowCompletionPopup] = useState(false);

  // Check for completion
  useEffect(() => {
    const mainHasSlots = state.mainSlots.length > 0;
    const isMainFilled = mainHasSlots && state.mainSlots.every(s => s.assignedTeacherId !== null);
    
    // Only check special if there are special slots defined (users were uploaded)
    let isSpecialFilled = true;
    if (state.specialSlots.length > 0) {
      isSpecialFilled = state.specialSlots.every(s => s.assignedTeacherId !== null);
    }

    if (mainHasSlots && isMainFilled && isSpecialFilled && !showCompletionPopup && localStorage.getItem('completed-shown') !== 'true') {
       setShowCompletionPopup(true);
       confetti({
         particleCount: 200,
         spread: 90,
         origin: { y: 0.5 },
         colors: ['#4ade80', '#22c55e', '#a855f7']
       });
       localStorage.setItem('completed-shown', 'true');
    }
  }, [state.mainSlots, state.specialSlots, showCompletionPopup]);

  const handleRandomizeMain = () => {
    const availableSlots = state.mainSlots.filter(s => s.assignedTeacherId === null);
    const assignedIds = new Set(state.mainSlots.map(s => s.assignedTeacherId).filter(Boolean));
    const availableTeachers = state.mainTeachers.filter(t => !assignedIds.has(t.id));

    if (availableSlots.length === 0) {
      alert(state.mainTeachers.length === 0 ? "Vui lòng tải lên danh sách giáo viên trước!" : "Đã hoàn thành toàn bộ lịch trực chính!");
      return;
    }
    if (availableTeachers.length === 0) {
      alert("Đã phân công hết danh sách giáo viên lịch chính!");
      return;
    }

    const { teacher, slot } = randomizeMain() || {};
    if (teacher && slot) {
       setSpinState({
         isOpen: true,
         type: 'main',
         candidates: availableTeachers.map(t => t.displayName),
         result: { teacherName: teacher.displayName, dateLabel: slot.dateLabel }
       });
    }
  };

  const handleRandomizeSpecial = () => {
    const availableSlots = state.specialSlots.filter(s => s.assignedTeacherId === null);
    const assignedIds = new Set(state.specialSlots.map(s => s.assignedTeacherId).filter(Boolean));
    const availableTeachers = state.specialTeachers.filter(t => !assignedIds.has(t.id));

    if (availableSlots.length === 0) {
      alert(state.specialTeachers.length === 0 ? "Vui lòng tải lên danh sách giáo viên đặc biệt trước!" : "Đã hoàn thành toàn bộ lịch trực đặc biệt!");
      return;
    }
    if (availableTeachers.length === 0) {
       alert("Đã phân công hết danh sách giáo viên đặc biệt!");
       return;
    }

    const { teacher, slot } = randomizeSpecial() || {};
    if (teacher && slot) {
       setSpinState({
         isOpen: true,
         type: 'special',
         candidates: availableTeachers.map(t => t.displayName),
         result: { teacherName: teacher.displayName, dateLabel: slot.dateLabel }
       });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans selection:bg-emerald-200 selection:text-emerald-900" id="print-zone">
      {/* HEADER */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-800 sticky text-gray-800 dark:text-gray-100 top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="bg-emerald-500 rounded-2xl p-2 shadow-lg shadow-emerald-500/30">
               <Leaf className="w-8 h-8 text-white" />
             </div>
             <div>
               <h1 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                 Mường Men
               </h1>
               <p className="text-sm font-medium text-emerald-600 dark:text-emerald-400">Hệ thống phân công trực hè</p>
             </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
               onClick={() => exportToExcel(state)}
               className="inline-flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-gray-100 dark:bg-gray-700/50 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl font-medium text-sm transition-colors text-gray-700 dark:text-gray-200"
            >
               <FileText className="w-4 h-4" /> Xuất Excel
            </button>
            <button
               onClick={() => exportToPDF('print-zone')}
               className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/50 rounded-xl font-medium text-sm transition-colors"
            >
               <Download className="w-4 h-4" /> Xuất PDF
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
        
        {/* TOP ACTIONS & UPLOADS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
           {/* Khu vực Chính */}
           <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Lịch Trực Chính Thức</h2>
                <div className="flex gap-2">
                   <button
                     onClick={() => {
                        resetAll();
                        localStorage.removeItem('completed-shown');
                     }}
                     className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                     title="Reset Lịch Chính"
                   >
                     <RotateCcw className="w-5 h-5" />
                   </button>
                   <button
                     onClick={handleRandomizeMain}
                     className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white shadow-lg shadow-emerald-500/20 rounded-xl font-semibold transition-all hover:-translate-y-0.5"
                   >
                     <PlayCircle className="w-5 h-5" /> Quay Ngẫu Nhiên
                   </button>
                </div>
              </div>
              <UploadCard 
                title="Tải lên danh sách giáo viên" 
                description="Hỗ trợ file Excel (có cột Họ và tên)"
                onUpload={loadMainTeachers}
                count={state.mainTeachers.length}
              />
           </div>

           {/* Khu vực Đặc Biệt */}
           <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Lịch Đặc Biệt (14-18)</h2>
                <div className="flex gap-2">
                   <button
                     onClick={() => {
                        resetSpecial();
                        localStorage.removeItem('completed-shown');
                     }}
                     className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                     title="Reset Lịch Đặc Biệt"
                   >
                     <RotateCcw className="w-5 h-5" />
                   </button>
                   <button
                     onClick={handleRandomizeSpecial}
                     className="inline-flex items-center gap-2 px-5 py-2.5 bg-purple-500 hover:bg-purple-600 active:bg-purple-700 text-white shadow-lg shadow-purple-500/20 rounded-xl font-semibold transition-all hover:-translate-y-0.5"
                   >
                     <PlayCircle className="w-5 h-5" /> Quay Đặc Biệt
                   </button>
                </div>
              </div>
              <UploadCard 
                title="Tải danh sách đặc biệt" 
                description="Dành cho 3 đồng chí chọn lọc"
                onUpload={loadSpecialTeachers}
                count={state.specialTeachers.length}
              />
           </div>
        </div>

        {/* PROGRESS BARS */}
        <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm flex flex-col md:flex-row gap-8">
           <div className="flex-1 space-y-2">
              <div className="flex justify-between text-sm font-semibold">
                 <span className="text-gray-500 dark:text-gray-400">Tiến độ Lịch Chính</span>
                 <span className="text-emerald-600">{state.mainSlots.filter(s=>s.assignedTeacherId).length} / {state.mainSlots.length || 1}</span>
              </div>
              <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-emerald-500 transition-all duration-500" 
                   style={{ width: `${state.mainSlots.length ? (state.mainSlots.filter(s=>s.assignedTeacherId).length / state.mainSlots.length)*100 : 0}%` }}
                  />
              </div>
           </div>
           {state.specialSlots.length > 0 && (
             <div className="flex-1 space-y-2">
                <div className="flex justify-between text-sm font-semibold">
                   <span className="text-gray-500 dark:text-gray-400">Tiến độ Đặc Biệt</span>
                   <span className="text-purple-600">{state.specialSlots.filter(s=>s.assignedTeacherId).length} / {state.specialSlots.length}</span>
                </div>
                <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                   <div 
                     className="h-full bg-purple-500 transition-all duration-500" 
                     style={{ width: `${state.specialSlots.length ? (state.specialSlots.filter(s=>s.assignedTeacherId).length / state.specialSlots.length)*100 : 0}%` }}
                    />
                </div>
             </div>
           )}
        </div>

        {/* TABLES */}
        <div className="space-y-12">
          {state.specialTeachers.length > 0 && (
             <ScheduleTable 
               title="Lịch Đặc Biệt (14/06 - 18/06)" 
               type="special"
               teachers={state.specialTeachers} 
               slots={state.specialSlots} 
             />
          )}

          <ScheduleTable 
            title="Lịch Trực Mùa Hè (01/06 - 31/07)"
            type="main"
            teachers={state.mainTeachers}
            slots={state.mainSlots}
            onSwap={swapMainSlots}
          />
        </div>

      </main>

      <SpinModal 
         isOpen={spinState.isOpen}
         type={spinState.type}
         candidates={spinState.candidates}
         finalResult={spinState.result}
         onComplete={() => setSpinState(prev => ({ ...prev, isOpen: false }))}
      />

      <AnimatePresence>
        {showCompletionPopup && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-3xl p-10 max-w-sm w-full text-center shadow-2xl relative overflow-hidden"
            >
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center">
                   <PartyPopper className="w-8 h-8" />
                </div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                Hoàn thành!
              </h3>
              <p className="text-gray-500 dark:text-gray-300 mb-8">
                Đã phân công xong toàn bộ lịch trực cho Mùa Hè.
              </p>
              <button 
                onClick={() => setShowCompletionPopup(false)}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white font-semibold rounded-xl transition-colors"
              >
                Đóng
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
