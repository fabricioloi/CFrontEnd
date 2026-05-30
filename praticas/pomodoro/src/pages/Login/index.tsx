import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../contexts/AuthContext';
import styles from './Login.module.css';

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuthContext();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (!username.trim() || !password) {
      setError('Preencha todos os campos');
      return;
    }

    if (login(username, password)) {
      navigate('/home');
    } else {
      setError('Usuário ou senha inválidos');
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
            <label htmlFor='username'>Usuário</label>
            <input
              id='username'
              type='text'
              value={username}
              onChange={e => setUsername(e.target.value)}
              placeholder='demo'
              autoComplete='username'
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

          <button type='submit' className={styles.submitBtn}>
            Entrar
          </button>

          <p className={styles.hint}>
            Use <strong>demo</strong> / <strong>demo123</strong>
          </p>
        </form>
      </div>
    </div>
  );
}
