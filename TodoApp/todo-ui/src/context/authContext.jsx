import { createContext, useState, useEffect } from 'react';
import apiClient, { setApiToken } from '../apiclient';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [notice, setNotice] = useState('');

  function login(data) {
    setApiToken(data.token);
    setSession(data);
    setNotice('');
  }

  function logout(message = '') {
    setApiToken(null);
    setSession(null);
    setNotice(message);
  }

  useEffect(() => {
    const interceptor = apiClient.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401 && error.config?.headers?.Authorization) {
          const current = apiClient.defaults.headers.common.Authorization;
          if (current === error.config.headers.Authorization) {
            setApiToken(null);
            setSession(null);
            setNotice('Your session has expired. Please log in again.');
          }
        }
        return Promise.reject(error);
      }
    );
    return () => apiClient.interceptors.response.eject(interceptor);
  }, []);

  useEffect(() => {
    if (!session) return;
    const timer = window.setTimeout(() => {
      setApiToken(null);
      setSession(null);
      setNotice('Your session has expired. Please log in again.');
    }, session.expiresIn * 1000);
    return () => window.clearTimeout(timer);
  }, [session]);

  return <AuthContext.Provider value={{ session, login, logout, notice }}>{children}</AuthContext.Provider>;
}
