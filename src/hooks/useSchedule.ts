import { useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { AppState, Teacher, ScheduleSlot } from '../types';
import { deduplicateNames, generateMainDates, generateSpecialDates } from '../utils';

const initialState: AppState = {
  mainTeachers: [],
  specialTeachers: [],
  mainSlots: generateMainDates(),
  specialSlots: generateSpecialDates(),
  isLocked: false,
};

export function useSchedule() {
  const [state, setState] = useLocalStorage<AppState>('muong-men-schedule-v1', initialState);

  const loadMainTeachers = useCallback((names: string[]) => {
    setState(prev => ({
      ...prev,
      mainTeachers: deduplicateNames(names),
      mainSlots: generateMainDates(), // reset slots on new upload
    }));
  }, [setState]);

  const loadSpecialTeachers = useCallback((names: string[]) => {
    setState(prev => ({
      ...prev,
      specialTeachers: deduplicateNames(names),
      specialSlots: generateSpecialDates(),
    }));
  }, [setState]);

  // Core randomizer logic for Main Schedule
  // Returns the name of the assigned teacher and their dates so UI can animate
  const randomizeMain = useCallback(() => {
    let result = null;
    setState(prev => {
      // Find unassigned slots and teachers
      const availableSlots = prev.mainSlots.filter(s => s.assignedTeacherId === null);
      const usedTeacherIds = new Set(prev.mainSlots.map(s => s.assignedTeacherId).filter(Boolean));
      const availableTeachers = prev.mainTeachers.filter(t => !usedTeacherIds.has(t.id));

      if (availableSlots.length === 0 || availableTeachers.length === 0) return prev;

      // Pick randomly
      const randomTeacherIdx = Math.floor(Math.random() * availableTeachers.length);
      const randomSlotIdx = Math.floor(Math.random() * availableSlots.length);

      const pickedTeacher = availableTeachers[randomTeacherIdx];
      const pickedSlot = availableSlots[randomSlotIdx];

      result = { teacher: pickedTeacher, slot: pickedSlot };

      // Update slot
      const newSlots = prev.mainSlots.map(s =>
        s.id === pickedSlot.id ? { ...s, assignedTeacherId: pickedTeacher.id } : s
      );

      return { ...prev, mainSlots: newSlots };
    });
    return result;
  }, [setState]);

  const randomizeSpecial = useCallback(() => {
    let result = null;
    setState(prev => {
      // Find unassigned slots and teachers
      const availableSlots = prev.specialSlots.filter(s => s.assignedTeacherId === null);
      const usedTeacherIds = new Set(prev.specialSlots.map(s => s.assignedTeacherId).filter(Boolean));
      const availableTeachers = prev.specialTeachers.filter(t => !usedTeacherIds.has(t.id));

      if (availableSlots.length === 0 || availableTeachers.length === 0) return prev;

      // Pick randomly
      const randomTeacherIdx = Math.floor(Math.random() * availableTeachers.length);
      const randomSlotIdx = Math.floor(Math.random() * availableSlots.length);

      const pickedTeacher = availableTeachers[randomTeacherIdx];
      const pickedSlot = availableSlots[randomSlotIdx];

      result = { teacher: pickedTeacher, slot: pickedSlot };

      // Update slot
      const newSlots = prev.specialSlots.map(s =>
        s.id === pickedSlot.id ? { ...s, assignedTeacherId: pickedTeacher.id } : s
      );

      return { ...prev, specialSlots: newSlots };
    });
    return result;
  }, [setState]);

  const resetAll = useCallback(() => {
    setState(prev => ({
      ...prev,
      mainSlots: generateMainDates(),
    }));
  }, [setState]);

  const resetSpecial = useCallback(() => {
    setState(prev => ({
      ...prev,
      specialSlots: generateSpecialDates(),
    }));
  }, [setState]);
  
  const swapMainSlots = useCallback((draggedTeacherId: string, targetTeacherId: string) => {
    setState(prev => {
      const newSlots = [...prev.mainSlots];
      
      const draggedSlotIndex = newSlots.findIndex(s => s.assignedTeacherId === draggedTeacherId);
      const targetSlotIndex = newSlots.findIndex(s => s.assignedTeacherId === targetTeacherId);
      
      if (draggedSlotIndex === -1 || targetSlotIndex === -1) return prev;
      
      // Swap assigned IDs
      newSlots[draggedSlotIndex] = { ...newSlots[draggedSlotIndex], assignedTeacherId: targetTeacherId };
      newSlots[targetSlotIndex] = { ...newSlots[targetSlotIndex], assignedTeacherId: draggedTeacherId };
      
      return { ...prev, mainSlots: newSlots };
    });
  }, [setState]);

  return {
    state, // contains mainTeachers, specialTeachers, mainSlots, specialSlots, isLocked
    loadMainTeachers,
    loadSpecialTeachers,
    randomizeMain,
    randomizeSpecial,
    resetAll,
    resetSpecial,
    swapMainSlots,
  };
}
