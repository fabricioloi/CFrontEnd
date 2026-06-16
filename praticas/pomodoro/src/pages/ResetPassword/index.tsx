import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import styles from './ResetPassword.module.css';

export function ResetPassword() {
  const navigate = useNavigate();
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (!resetToken.trim() || !newPassword) {
      setError('Preencha todos os campos');
      return;
    }

    if (newPassword.length < 6) {
      setError('A nova senha deve ter no mínimo 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { resetToken, newPassword });
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao redefinir senha');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.card}>
          <div className={styles.logo}>
            <span className={styles.logoIcon}>✅</span>
            <h1 className={styles.logoTitle}>Chronos</h1>
          </div>
          <p className={styles.success}>Senha redefinida com sucesso!</p>
          <div className={styles.links}>
            <button className={styles.submitBtn} onClick={() => navigate('/')}>
              Ir para o login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🔒</span>
          <h1 className={styles.logoTitle}>Chronos</h1>
          <p className={styles.logoSubtitle}>Redefinir senha</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor='resetToken'>Token de recuperação</label>
            <input
              id='resetToken'
              type='text'
              value={resetToken}
              onChange={e => setResetToken(e.target.value)}
              placeholder='Cole o token aqui'
            />
          </div>

          <div className={styles.field}>
            <label htmlFor='newPassword'>Nova senha</label>
            <input
              id='newPassword'
              type='password'
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder='Mínimo 6 caracteres'
              autoComplete='new-password'
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type='submit' className={styles.submitBtn} disabled={loading}>
            {loading ? 'Aguarde...' : 'Redefinir senha'}
          </button>
        </form>

        <div className={styles.links}>
          <Link to='/forgot-password' className={styles.link}>
            ← Voltar
          </Link>
        </div>
      </div>
    </div>
  );
}
