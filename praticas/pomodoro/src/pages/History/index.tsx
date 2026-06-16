import { Link } from 'react-router-dom';
import { usePomodoroContext } from '../../contexts/PomodoroContext';
import type { TaskType } from '../../types';
import styles from './History.module.css';

const MODE_LABELS: Record<TaskType, string> = {
  work: 'Foco',
  'short-break': 'Pausa Curta',
  'long-break': 'Pausa Longa',
};

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  if (m === 0) return `${s}s`;
  if (s === 0) return `${m}min`;
  return `${m}min ${s}s`;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function History() {
  const { history, clearHistory } = usePomodoroContext();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to='/home' className={styles.backLink}>
          ← Voltar ao Timer
        </Link>
        <h1 className={styles.title}>Histórico de Tarefas</h1>
        {history.length > 0 && (
          <button
            className={styles.clearBtn}
            onClick={() => {
              if (confirm('Limpar todo o histórico?')) clearHistory();
            }}
          >
            Limpar
          </button>
        )}
      </header>

      <main className={styles.main}>
        {history.length === 0 ? (
          <div className={styles.empty}>
            <p>Nenhuma tarefa registrada ainda.</p>
            <Link to='/home' className={styles.startLink}>
              Iniciar primeira sessão →
            </Link>
          </div>
        ) : (
          <>
            <div className={styles.summary}>
              <div className={styles.summaryCard}>
                <span className={styles.summaryNumber}>
                  {history.filter(t => t.status === 'completed').length}
                </span>
                <span className={styles.summaryLabel}>Concluídas</span>
              </div>
              <div className={styles.summaryCard}>
                <span className={styles.summaryNumber}>
                  {history.filter(t => t.status === 'interrupted').length}
                </span>
                <span className={styles.summaryLabel}>Interrompidas</span>
              </div>
              <div className={styles.summaryCard}>
                <span className={styles.summaryNumber}>
                  {history.filter(
                    t => t.status === 'completed' && t.type === 'work',
                  ).length}
                </span>
                <span className={styles.summaryLabel}>Sessões de Foco</span>
              </div>
            </div>

            <div className={styles.list}>
              {history.map(task => (
                <div
                  key={task.id}
                  className={`${styles.item} ${task.status === 'interrupted' ? styles.interrupted : styles.completed}`}
                >
                  <div className={styles.itemLeft}>
                    <span className={styles.itemStatus}>
                      {task.status === 'completed' ? '✅' : '⛔'}
                    </span>
                    <div>
                      <p className={styles.itemName}>{task.name}</p>
                      <p className={styles.itemMeta}>
                        {MODE_LABELS[task.type]} •{' '}
                        {formatDuration(task.duration)}
                      </p>
                    </div>
                  </div>
                  <div className={styles.itemRight}>
                    <span className={styles.itemDate}>
                      {formatDate(task.startDate)}
                    </span>
                    <span
                      className={`${styles.badge} ${task.status === 'completed' ? styles.badgeCompleted : styles.badgeInterrupted}`}
                    >
                      {task.status === 'completed' ? 'Concluído' : 'Interrompido'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
