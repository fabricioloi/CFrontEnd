import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useAuthContext } from '../../contexts/AuthContext';

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuthContext();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!username.trim() || !password) {
      alert('Preencha todos os campos');
      return;
    }

    if (login(username, password)) {
      alert('Bem-vindo!');
      navigate('/home');
    } else {
      alert('Usuário ou senha inválidos');
    }
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}>
      <form onSubmit={handleSubmit} style={{ border: '1px solid #ccc', padding: '20px', borderRadius: '8px' }}>
        <h2>Login Pomodoro</h2>
        <div>
          <label htmlFor="user">Usuário:</label><br/>
          <input id="user" type="text" value={username} onChange={e => setUsername(e.target.value)} />
        </div>
        <br/>
        <div>
          <label htmlFor="pass">Senha:</label><br/>
          <input id="pass" type="password" value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        <br/>
        <button type="submit">Entrar</button>
        <hr/>
        <button type="button" onClick={() => alert('Cadastro em breve')}>Cadastrar</button>
        <button type="button" onClick={() => alert('Recuperação em breve')}>Esqueci a senha</button>
      </form>
    </div>
  );
}