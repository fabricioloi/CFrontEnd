import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { api } from '../../services/api';
import type { Settings, Task, TaskType, TimerState } from '../../types';

type ApiTask = {
  id: number;
  name: string;
  duration: number;
  type: string;
  startDate: string;
  completeDate?: string | null;
  interruptDate?: string | null;
};

type PomodoroContextValue = {
  settings: Settings;
  updateSettings: (s: Partial<Settings>) => Promise<void>;
  history: Task[];
  clearHistory: () => Promise<void>;
  timerState: TimerState;
  currentMode: TaskType;
  timeLeft: number;
  taskName: string;
  setTaskName: (name: string) => void;
  setCurrentMode: (mode: TaskType) => void;
  startTimer: () => void;
  pauseTimer: () => void;
  resumeTimer: () => void;
  interruptTimer: () => void;
};

const PomodoroContext = createContext<PomodoroContextValue | null>(null);

const DEFAULT_SETTINGS: Settings = {
  workTime: 25,
  shortBreakTime: 5,
  longBreakTime: 15,
};

// Converte o tipo do banco (underscore) para o tipo do frontend (hifenizado)
function toFrontendType(raw: string): TaskType {
  const map: Record<string, TaskType> = {
    work: 'work',
    short_break: 'short-break',
    long_break: 'long-break',
  };
  return map[raw] ?? 'work';
}

function apiTaskToTask(t: ApiTask): Task {
  return {
    id: String(t.id),
    name: t.name,
    duration: t.duration,
    type: toFrontendType(t.type),
    status: t.completeDate ? 'completed' : 'interrupted',
    startDate: t.startDate,
    completeDate: t.completeDate ?? undefined,
    interruptDate: t.interruptDate ?? undefined,
  };
}

function getModeTime(mode: TaskType, settings: Settings): number {
  if (mode === 'work') return settings.workTime * 60;
  if (mode === 'short-break') return settings.shortBreakTime * 60;
  return settings.longBreakTime * 60;
}

export function PomodoroContextProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [history, setHistory] = useState<Task[]>([]);
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [currentMode, setCurrentModeState] = useState<TaskType>('work');
  const [timeLeft, setTimeLeft] = useState<number>(DEFAULT_SETTINGS.workTime * 60);
  const [taskName, setTaskName] = useState('');

  const startDateRef = useRef<string>('');
  const durationRef = useRef<number>(0);
  const createdTaskIdRef = useRef<number | null>(null);
  // Ref para evitar closure stale no taskName dentro do useEffect do timer
  const taskNameRef = useRef(taskName);
  taskNameRef.current = taskName;

  // Carrega settings e histórico da API ao montar
  useEffect(() => {
    api.get<Settings>('/settings')
      .then(s => {
        setSettings(s);
        setTimeLeft(s.workTime * 60);
      })
      .catch(() => {});

    api.get<ApiTask[]>('/tasks')
      .then(tasks => setHistory(tasks.map(apiTaskToTask)))
      .catch(() => {});
  }, []);

  // Decrementa o timer a cada segundo quando está rodando
  useEffect(() => {
    if (timerState !== 'running') return;
    const id = setInterval(() => {
      setTimeLeft(t => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [timerState]);

  // Detecta quando o timer chega a zero e completa a tarefa
  const prevTimeLeftRef = useRef(timeLeft);
  useEffect(() => {
    if (prevTimeLeftRef.current > 0 && timeLeft === 0 && timerState === 'running') {
      setTimerState('idle');
      setTaskName('');

      if (createdTaskIdRef.current) {
        const taskId = createdTaskIdRef.current;
        createdTaskIdRef.current = null;
        api.patch(`/tasks/${taskId}/complete`)
          .then(() => api.get<ApiTask[]>('/tasks'))
          .then(tasks => setHistory(tasks.map(apiTaskToTask)))
          .catch(() => {});
      }
    }
    prevTimeLeftRef.current = timeLeft;
  }, [timeLeft, timerState]);

  const updateSettings = useCallback(async (partial: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
      api.put('/settings', next).catch(() => {});
      return next;
    });
  }, []);

  const setCurrentMode = useCallback(
    (mode: TaskType) => {
      if (timerState !== 'idle') return;
      setCurrentModeState(mode);
      setTimeLeft(getModeTime(mode, settings));
    },
    [timerState, settings],
  );

  const startTimer = useCallback(() => {
    const now = new Date().toISOString();
    startDateRef.current = now;
    durationRef.current = timeLeft;
    setTimerState('running');

    // Cria a tarefa na API ao iniciar
    api.post<ApiTask>('/tasks', {
      name: taskNameRef.current || 'Sem título',
      duration: getModeTime(currentMode, settings),
      type: currentMode,
      startDate: now,
    })
      .then(t => { createdTaskIdRef.current = t.id; })
      .catch(() => {});
  }, [timeLeft, currentMode, settings]);

  const pauseTimer = useCallback(() => {
    setTimerState('paused');
  }, []);

  const resumeTimer = useCallback(() => {
    setTimerState('running');
  }, []);

  const interruptTimer = useCallback(() => {
    setTimerState('idle');
    setTimeLeft(getModeTime(currentMode, settings));
    setTaskName('');

    if (createdTaskIdRef.current) {
      const taskId = createdTaskIdRef.current;
      createdTaskIdRef.current = null;
      api.patch(`/tasks/${taskId}/interrupt`)
        .then(() => api.get<ApiTask[]>('/tasks'))
        .then(tasks => setHistory(tasks.map(apiTaskToTask)))
        .catch(() => {});
    }
  }, [currentMode, settings]);

  const clearHistory = useCallback(async () => {
    await api.delete('/tasks').catch(() => {});
    setHistory([]);
  }, []);

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      history,
      clearHistory,
      timerState,
      currentMode,
      timeLeft,
      taskName,
      setTaskName,
      setCurrentMode,
      startTimer,
      pauseTimer,
      resumeTimer,
      interruptTimer,
    }),
    [
      settings,
      updateSettings,
      history,
      clearHistory,
      timerState,
      currentMode,
      timeLeft,
      taskName,
      setCurrentMode,
      startTimer,
      pauseTimer,
      resumeTimer,
      interruptTimer,
    ],
  );

  return (
    <PomodoroContext.Provider value={value}>
      {children}
    </PomodoroContext.Provider>
  );
}

export function usePomodoroContext() {
  const ctx = useContext(PomodoroContext);
  if (!ctx)
    throw new Error('usePomodoroContext must be used within PomodoroContextProvider');
  return ctx;
}
