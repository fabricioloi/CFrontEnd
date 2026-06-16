import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../services/api';
import styles from './ForgotPassword.module.css';

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setResetToken('');

    if (!email.trim()) {
      setError('Informe seu e-mail');
      return;
    }

    setLoading(true);
    try {
      const data = await api.post<{ message: string; resetToken: string | null }>(
        '/auth/forgot-password',
        { email },
      );
      if (data.resetToken) {
        setResetToken(data.resetToken);
      } else {
        setError('E-mail não encontrado');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao solicitar recuperação');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🔑</span>
          <h1 className={styles.logoTitle}>Chronos</h1>
          <p className={styles.logoSubtitle}>Recuperar senha</p>
        </div>

        {!resetToken ? (
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.field}>
              <label htmlFor='email'>E-mail cadastrado</label>
              <input
                id='email'
                type='email'
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder='seu@email.com'
                autoComplete='email'
              />
            </div>

            {error && <p className={styles.error}>{error}</p>}

            <button type='submit' className={styles.submitBtn} disabled={loading}>
              {loading ? 'Aguarde...' : 'Solicitar token'}
            </button>
          </form>
        ) : (
          <div className={styles.form}>
            <div className={styles.success}>
              <p>Token gerado com sucesso. Copie e cole na tela de redefinição:</p>
            </div>
            <div className={styles.field}>
              <label>Token de recuperação</label>
              <textarea
                readOnly
                value={resetToken}
                rows={3}
                onClick={e => (e.target as HTMLTextAreaElement).select()}
              />
            </div>
            <Link to='/reset-password' className={styles.submitBtn} style={{ textAlign: 'center', textDecoration: 'none', display: 'block' }}>
              Ir para redefinição de senha
            </Link>
          </div>
        )}

        <div className={styles.links}>
          <Link to='/' className={styles.link}>
            Voltar ao login
          </Link>
        </div>
      </div>
    </div>
  );
}
