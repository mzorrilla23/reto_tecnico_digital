import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/axios';

interface LmsContextType {
  user: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const LmsContext = createContext<LmsContextType | undefined>(undefined);

export const LmsProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Al recargar la página, verificamos si ya hay sesión
  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('username');
    if (token && storedUser) {
      setUser(storedUser);
      setIsAuthenticated(true);
    }
  }, []);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      // 1. Llamada al Backend (Puerto 8080)
      const { data } = await authApi.post('/login', { username, password });

      // 2. Guardar en LocalStorage
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', data.username);

      // 3. Actualizar Estado
      setUser(data.username);
      setIsAuthenticated(true);
      
    } catch (error) {
      console.error("Error de autenticación", error);
      throw new Error("Credenciales inválidas"); // Lanzamos error para que lo capture la vista
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setUser(null);
    setIsAuthenticated(false);
  };

  return (
    <LmsContext.Provider value={{ user, isAuthenticated, isLoading, login, logout }}>
      {children}
    </LmsContext.Provider>
  );
};

export const useLms = () => {
  const context = useContext(LmsContext);
  if (!context) throw new Error('useLms debe usarse dentro de LmsProvider');
  return context;
};