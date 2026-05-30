import { Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '../../components/ProtectedRoute';
import { History } from '../../pages/History';
import { Home } from '../../pages/Home';
import { Login } from '../../pages/Login';

export function MainRouter() {
  return (
    <Routes>
      <Route path='/' element={<Login />} />
      <Route
        path='/home'
        element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        }
      />
      <Route
        path='/history'
        element={
          <ProtectedRoute>
            <History />
          </ProtectedRoute>
        }
      />
      <Route path='*' element={<Navigate to='/' replace />} />
    </Routes>
  );
}
