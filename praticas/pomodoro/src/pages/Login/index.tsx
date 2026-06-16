import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../contexts/AuthContext';
import styles from './Login.module.css';

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuthContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
      navigate('/home');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>⏱</span>
          <h1 className={styles.logoTitle}>Chronos</h1>
          <p className={styles.logoSubtitle}>Pomodoro Timer</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor='email'>E-mail</label>
            <input
              id='email'
              type='email'
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder='seu@email.com'
              autoComplete='email'
            />
          </div>

          <div className={styles.field}>
            <label htmlFor='password'>Senha</label>
            <input
              id='password'
              type='password'
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder='••••••••'
              autoComplete='current-password'
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type='submit' className={styles.submitBtn} disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className={styles.links}>
          <Link to='/forgot-password' className={styles.link}>
            Esqueci minha senha
          </Link>
          <span className={styles.separator}>•</span>
          <Link to='/register' className={styles.link}>
            Criar conta
          </Link>
        </div>
      </div>
    </div>
  );
}
