import { BrowserRouter } from 'react-router-dom';
import { AuthContextProvider } from './contexts/AuthContext';
import { PomodoroContextProvider } from './contexts/PomodoroContext';
import { MainRouter } from './routers/MainRouter';
import './App.css';

export default function App() {
  return (
    <AuthContextProvider>
      <PomodoroContextProvider>
        <BrowserRouter>
          <MainRouter />
        </BrowserRouter>
      </PomodoroContextProvider>
    </AuthContextProvider>
  );
}
