export interface Teacher {
  id: string;
  originalName: string;
  displayName: string;
}

export interface ScheduleSlot {
  id: string;
  dateLabel: string;
  assignedTeacherId: string | null;
}

export interface AppState {
  mainTeachers: Teacher[];
  specialTeachers: Teacher[];
  mainSlots: ScheduleSlot[];
  specialSlots: ScheduleSlot[];
  isLocked: boolean;
}
