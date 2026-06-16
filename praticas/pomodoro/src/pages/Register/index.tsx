import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../../contexts/AuthContext';
import styles from './Register.module.css';

export function Register() {
  const navigate = useNavigate();
  const { register } = useAuthContext();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || !password) {
      setError('Preencha todos os campos');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/home');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar conta');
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
          <p className={styles.logoSubtitle}>Criar nova conta</p>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor='name'>Nome</label>
            <input
              id='name'
              type='text'
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder='Seu nome'
              autoComplete='name'
            />
          </div>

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
              placeholder='Mínimo 6 caracteres'
              autoComplete='new-password'
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button type='submit' className={styles.submitBtn} disabled={loading}>
            {loading ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <div className={styles.links}>
          <Link to='/' className={styles.link}>
            Já tenho conta — fazer login
          </Link>
        </div>
      </div>
    </div>
  );
}
