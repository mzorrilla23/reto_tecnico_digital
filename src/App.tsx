import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LmsProvider, useLms } from './context/LmsContext';
import { Login } from './pages/Login';
import { Layout } from './components/Layout';
import { Catalog } from './pages/Catalog';
import { CourseDetail } from './pages/CourseDetail';

// Guard para rutas protegidas
const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const { user } = useLms();
  return user ? children : <Navigate to="/login" replace />;
};

function App() {
  return (
    <LmsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route path="/" element={<Catalog />} /> {/* B.2 */}
            <Route path="/my-courses" element={<Catalog showOnlyEnrolled />} /> {/* B.3 */}
            <Route path="/course/:id" element={<CourseDetail />} /> {/* B.2 Detalle */}
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </LmsProvider>
  );
}

export default App;

/*import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.tsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
*/