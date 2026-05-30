export type TaskType = 'work' | 'short-break' | 'long-break';

export type TaskStatus = 'completed' | 'interrupted';

export type Task = {
  id: string;
  name: string;
  duration: number;
  type: TaskType;
  status: TaskStatus;
  startDate: string;
  completeDate?: string;
  interruptDate?: string;
};

export type Settings = {
  workTime: number;
  shortBreakTime: number;
  longBreakTime: number;
};

export type TimerState = 'idle' | 'running' | 'paused';
