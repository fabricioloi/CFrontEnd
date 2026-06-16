import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuthContext } from '../../contexts/AuthContext';
import { usePomodoroContext } from '../../contexts/PomodoroContext';
import type { TaskType } from '../../types';
import styles from './Home.module.css';

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const s = (seconds % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

const MODE_LABELS: Record<TaskType, string> = {
  work: 'Foco',
  'short-break': 'Pausa Curta',
  'long-break': 'Pausa Longa',
};

export function Home() {
  const { logout, user } = useAuthContext();
  const {
    settings,
    updateSettings,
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
    history,
  } = usePomodoroContext();

  const [showSettings, setShowSettings] = useState(false);
  const [workInput, setWorkInput] = useState(String(settings.workTime));
  const [shortInput, setShortInput] = useState(String(settings.shortBreakTime));
  const [longInput, setLongInput] = useState(String(settings.longBreakTime));

  function handleSaveSettings() {
    const work = Math.max(1, parseInt(workInput) || 25);
    const short = Math.max(1, parseInt(shortInput) || 5);
    const long = Math.max(1, parseInt(longInput) || 15);
    updateSettings({ workTime: work, shortBreakTime: short, longBreakTime: long });
    setWorkInput(String(work));
    setShortInput(String(short));
    setLongInput(String(long));
    setShowSettings(false);
  }

  const isRunning = timerState === 'running';
  const isPaused = timerState === 'paused';
  const isIdle = timerState === 'idle';

  const completedToday = history.filter(t => {
    if (t.status !== 'completed' || t.type !== 'work') return false;
    const d = new Date(t.completeDate ?? '');
    const now = new Date();
    return d.toDateString() === now.toDateString();
  }).length;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <span className={styles.brand}>⏱ Chronos{user ? ` — Olá, ${user.name}` : ''}</span>
        <nav className={styles.nav}>
          <Link to='/history' className={styles.navLink}>
            Histórico ({history.length})
          </Link>
          <button
            className={styles.settingsBtn}
            onClick={() => setShowSettings(v => !v)}
          >
            ⚙️ Config
          </button>
          <button className={styles.logoutBtn} onClick={logout}>
            Sair
          </button>
        </nav>
      </header>

      {showSettings && (
        <div className={styles.settingsPanel}>
          <h3>Configurações de Tempo (minutos)</h3>
          <div className={styles.settingsRow}>
            <label>
              Foco
              <input
                type='number'
                min={1}
                max={120}
                value={workInput}
                onChange={e => setWorkInput(e.target.value)}
              />
            </label>
            <label>
              Pausa Curta
              <input
                type='number'
                min={1}
                max={60}
                value={shortInput}
                onChange={e => setShortInput(e.target.value)}
              />
            </label>
            <label>
              Pausa Longa
              <input
                type='number'
                min={1}
                max={90}
                value={longInput}
                onChange={e => setLongInput(e.target.value)}
              />
            </label>
          </div>
          <div className={styles.settingsBtns}>
            <button className={styles.saveBtn} onClick={handleSaveSettings}>
              Salvar
            </button>
            <button
              className={styles.cancelBtn}
              onClick={() => setShowSettings(false)}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <main className={styles.main}>
        <div className={styles.modeTabs}>
          {(['work', 'short-break', 'long-break'] as TaskType[]).map(mode => (
            <button
              key={mode}
              className={`${styles.modeTab} ${currentMode === mode ? styles.modeTabActive : ''}`}
              onClick={() => setCurrentMode(mode)}
              disabled={!isIdle}
            >
              {MODE_LABELS[mode]}
            </button>
          ))}
        </div>

        <div className={`${styles.timerCard} ${styles[currentMode.replace('-', '')]}`}>
          <div className={styles.timerDisplay}>{formatTime(timeLeft)}</div>
          <p className={styles.modeLabel}>{MODE_LABELS[currentMode]}</p>
        </div>

        {isIdle && (
          <input
            className={styles.taskInput}
            type='text'
            placeholder='Nome da tarefa (opcional)'
            value={taskName}
            onChange={e => setTaskName(e.target.value)}
            maxLength={80}
          />
        )}

        <div className={styles.controls}>
          {isIdle && (
            <button className={styles.startBtn} onClick={startTimer}>
              ▶ Iniciar
            </button>
          )}
          {isRunning && (
            <>
              <button className={styles.pauseBtn} onClick={pauseTimer}>
                ⏸ Pausar
              </button>
              <button className={styles.interruptBtn} onClick={interruptTimer}>
                ✖ Interromper
              </button>
            </>
          )}
          {isPaused && (
            <>
              <button className={styles.startBtn} onClick={resumeTimer}>
                ▶ Continuar
              </button>
              <button className={styles.interruptBtn} onClick={interruptTimer}>
                ✖ Interromper
              </button>
            </>
          )}
        </div>

        <p className={styles.todayCount}>
          Sessões de foco hoje: <strong>{completedToday}</strong>
        </p>
      </main>
    </div>
  );
}
