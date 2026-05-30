import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { Settings, Task, TaskType, TimerState } from '../../types';

type PomodoroContextValue = {
  settings: Settings;
  updateSettings: (s: Partial<Settings>) => void;
  history: Task[];
  clearHistory: () => void;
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

const HISTORY_KEY = 'chronos-history';
const SETTINGS_KEY = 'chronos-settings';

const DEFAULT_SETTINGS: Settings = {
  workTime: 25,
  shortBreakTime: 5,
  longBreakTime: 15,
};

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } as Settings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function loadHistory(): Task[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Task[];
  } catch {
    return [];
  }
}

function getModeTime(mode: TaskType, settings: Settings): number {
  if (mode === 'work') return settings.workTime * 60;
  if (mode === 'short-break') return settings.shortBreakTime * 60;
  return settings.longBreakTime * 60;
}

export function PomodoroContextProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [history, setHistory] = useState<Task[]>(loadHistory);
  const [timerState, setTimerState] = useState<TimerState>('idle');
  const [currentMode, setCurrentModeState] = useState<TaskType>('work');
  const [timeLeft, setTimeLeft] = useState<number>(
    () => getModeTime('work', loadSettings()),
  );
  const [taskName, setTaskName] = useState('');

  const startDateRef = useRef<string>('');
  const durationRef = useRef<number>(0);

  // Persiste histórico no localStorage
  useEffect(() => {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  }, [history]);

  // Persiste settings no localStorage
  useEffect(() => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  }, [settings]);

  // Decrementa o timer a cada segundo quando está rodando
  useEffect(() => {
    if (timerState !== 'running') return;
    const id = setInterval(() => {
      setTimeLeft(t => Math.max(0, t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [timerState]);

  // Detecta quando o timer chega a zero e completa a tarefa automaticamente
  const prevTimeLeftRef = useRef(timeLeft);
  useEffect(() => {
    if (
      prevTimeLeftRef.current > 0 &&
      timeLeft === 0 &&
      timerState === 'running'
    ) {
      const elapsed = getModeTime(currentMode, settings) - 0;
      const task: Task = {
        id: crypto.randomUUID(),
        name: taskName || 'Sem título',
        duration: elapsed,
        type: currentMode,
        status: 'completed',
        startDate: startDateRef.current,
        completeDate: new Date().toISOString(),
      };
      setHistory(prev => [task, ...prev]);
      setTimerState('idle');
      setTaskName('');
    }
    prevTimeLeftRef.current = timeLeft;
  }, [timeLeft, timerState, currentMode, settings, taskName]);

  const updateSettings = useCallback((partial: Partial<Settings>) => {
    setSettings(prev => {
      const next = { ...prev, ...partial };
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
    startDateRef.current = new Date().toISOString();
    durationRef.current = timeLeft;
    setTimerState('running');
  }, [timeLeft]);

  const pauseTimer = useCallback(() => {
    setTimerState('paused');
  }, []);

  const resumeTimer = useCallback(() => {
    setTimerState('running');
  }, []);

  const interruptTimer = useCallback(() => {
    const elapsed = durationRef.current - timeLeft;
    const task: Task = {
      id: crypto.randomUUID(),
      name: taskName || 'Sem título',
      duration: elapsed,
      type: currentMode,
      status: 'interrupted',
      startDate: startDateRef.current,
      interruptDate: new Date().toISOString(),
    };
    setHistory(prev => [task, ...prev]);
    setTimerState('idle');
    setTimeLeft(getModeTime(currentMode, settings));
    setTaskName('');
  }, [taskName, currentMode, settings, timeLeft]);

  const clearHistory = useCallback(() => {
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
    throw new Error(
      'usePomodoroContext must be used within PomodoroContextProvider',
    );
  return ctx;
}
