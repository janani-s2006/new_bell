
export enum ScheduleType {
  NORMAL = 'normal',
  EXAM = 'exam'
}

export interface BellSlot {
  label: string;
  startTime: string; 
  endTime: string;   
  type: 'period' | 'interval' | 'lunch' | 'dismissal';
}

export interface ScheduleConfig {
  daysEnabled: number[]; 
  slots: BellSlot[];     
  isDayWise?: boolean;
  daySpecificSlots?: Record<number, BellSlot[]>;
}

export interface Department {
  id: string;
  name: string;
  isActive: boolean;
  lastBellTriggered: string | null;
  statusMessage?: string;
}

export interface DatabaseState {
  system: {
    activeScheduleType: ScheduleType;
    allDepartmentsMode: boolean;
    lastConfigUpdate: number;
  };
  schedules: {
    [ScheduleType.NORMAL]: ScheduleConfig;
    [ScheduleType.EXAM]: ScheduleConfig;
  };
  departments: Department[];
}
