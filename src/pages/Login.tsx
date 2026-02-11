import React, { useState } from 'react';
import { useLms } from '../context/LmsContext';
import { useNavigate } from 'react-router-dom';

export const Login = () => {
  const { login, isLoading } = useLms();
  const navigate = useNavigate();
  
  // Estados locales para el formulario
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null); // Limpiar errores previos

    try {
      // Llamamos al login pasando ambos parámetros
      await login(email, password);
      navigate('/'); // Redirección si todo sale bien
    } catch (err) {
      setError('Usuario o contraseña incorrectos');
    }
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gray-100">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">Bienvenido LMS</h2>
        
        {/* Mensaje de Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm text-center">
            {error}
          </div>
        )}

        <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2">Usuario / Email</label>
            <input 
            type="text" // Cambiado a text por si usas usernames sin @
            placeholder="admin@utp.edu.pe" 
            required 
            className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
            value={email} 
            onChange={e => setEmail(e.target.value)}
            />
        </div>

        <div className="mb-6">
            <label className="block text-gray-700 text-sm font-bold mb-2">Contraseña</label>
            <input 
            type="password" 
            placeholder="******" 
            required
            className="w-full p-3 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
            value={password}
            onChange={e => setPassword(e.target.value)}
            />
        </div>

        <button 
          disabled={isLoading} 
          className="w-full bg-blue-600 text-white p-3 rounded font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {isLoading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              Ingresando...
            </span>
          ) : 'Iniciar Sesión'}
        </button>
      </form>
    </div>
  );
};