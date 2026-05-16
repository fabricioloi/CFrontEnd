import { BrowserRouter, Route, Routes } from 'react-router';
import { AuthContextProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Login } from './pages/Login';

function HomeSimulada() {
  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h1>Chronos Pomodoro - Dashboard</h1>
      <p>Parabéns, conseguiu fazer o login com sucesso!</p>
      <button onClick={() => {
        sessionStorage.clear();
        window.location.href = '/';
      }}>
        Sair / Logout
      </button>
    </div>
  );
}

export default function App() {
  return (
    <AuthContextProvider>
      {/* Esta div garante que o container ocupe a tela toda e centralize o card de Login */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh', 
        width: '100vw',
        backgroundColor: '#1a1a1a' // Mantém o fundo escuro padrão do seu template
      }}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Login />} />
            <Route 
              path="/home" 
              element = {
                <ProtectedRoute>
                  <HomeSimulada />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </BrowserRouter>
      </div>
    </AuthContextProvider>
  );
}