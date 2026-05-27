import React, { useState } from 'react';
import { AppState, Teacher, ScheduleSlot } from '../types';
import { CalendarDays, Clock, User, ArrowRightLeft } from 'lucide-react';

interface ScheduleTableProps {
  slots: ScheduleSlot[];
  teachers: Teacher[];
  title: string;
  type: 'main' | 'special';
  onSwap?: (draggedId: string, targetId: string) => void;
}

export function ScheduleTable({ slots, teachers, title, type, onSwap }: ScheduleTableProps) {
  const [draggedTeacher, setDraggedTeacher] = useState<string | null>(null);

  const getTeacher = (id: string | null) => teachers.find(t => t.id === id);

  const handleDragStart = (e: React.DragEvent, teacherId: string) => {
    setDraggedTeacher(teacherId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", teacherId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow drop
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: React.DragEvent, targetTeacherId: string) => {
    e.preventDefault();
    if (draggedTeacher && draggedTeacher !== targetTeacherId && onSwap) {
      onSwap(draggedTeacher, targetTeacherId);
    }
    setDraggedTeacher(null);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-100 dark:border-gray-700">
        <div className={`p-2 rounded-xl ${type === 'main' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400' : 'bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400'}`}>
          <CalendarDays className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{title}</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {slots.map((slot) => {
          const teacher = getTeacher(slot.assignedTeacherId);
          const isAssigned = !!teacher;

          return (
            <div
              key={slot.id}
              className={`p-4 rounded-2xl border transition-all ${isAssigned ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800/50 dark:bg-emerald-900/10 hover:shadow-md' : 'border-dashed border-gray-200 bg-gray-50/30 dark:border-gray-700 dark:bg-gray-800/20'} relative group`}
              draggable={isAssigned}
              onDragStart={(e) => isAssigned && handleDragStart(e, teacher.id)}
              onDragOver={handleDragOver}
              onDrop={(e) => isAssigned && handleDrop(e, teacher.id)}
            >
              <div className="flex justify-between items-start mb-3">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300">
                  <CalendarDays className="w-3.5 h-3.5" />
                  {slot.dateLabel}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                  <Clock className="w-3.5 h-3.5" />
                  08:00 - 09:00
                </span>
              </div>
              
              <div className="flex items-center p-3 rounded-xl bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mr-3 ${isAssigned ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-300' : 'bg-gray-100 text-gray-400 dark:bg-gray-700'}`}>
                  <User className="w-5 h-5" />
                </div>
                <div>
                   {isAssigned ? (
                     <p className="font-bold text-gray-900 dark:text-gray-100 text-lg">
                        {teacher.displayName}
                     </p>
                   ) : (
                     <p className="font-medium text-gray-400 italic">Chưa xếp</p>
                   )}
                </div>

                {isAssigned && type === 'main' && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-gray-400 cursor-grab active:cursor-grabbing" title="Kéo để đổi lịch">
                    <ArrowRightLeft className="w-5 h-5" />
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
