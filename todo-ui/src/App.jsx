import { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/authContext';
import Login from './pages/login';
import Signup from './pages/signup';
import Dashboard from './pages/dashboard';
import './App.css';

function AppRoutes() {
  const { session } = useContext(AuthContext);
  const home = session ? '/dashboard' : '/login';
  return <Routes>
    <Route path="/login" element={session ? <Navigate to="/dashboard" replace /> : <Login />} />
    <Route path="/signup" element={session ? <Navigate to="/dashboard" replace /> : <Signup />} />
    <Route path="/dashboard" element={session ? <Dashboard /> : <Navigate to="/login" replace />} />
    <Route path="*" element={<Navigate to={home} replace />} />
  </Routes>;
}

export default function App() {
  return <BrowserRouter><AuthProvider><AppRoutes /></AuthProvider></BrowserRouter>;
}
