import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useLms } from '../context/LmsContext';
import { LogOut, BookOpen, GraduationCap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { coursesApi } from '../api/axios'; // Importamos la instancia de Axios

export const Layout = () => {
  const { user, logout } = useLms(); 
  // Ya no sacamos 'myCoursesCount' del contexto, lo calculamos aquí localmente.
  
  const navigate = useNavigate();
  const location = useLocation(); // Para detectar cambios de ruta
  const [count, setCount] = useState(0);

  // Efecto para consultar la cantidad de cursos inscritos
  useEffect(() => {
    const fetchEnrollmentCount = async () => {
      try {
        // Solo intentamos cargar si hay usuario
        if (!user) return;

        // Llamamos al endpoint de "Mis Cursos"
        const { data } = await coursesApi.get('/me/enrollments');
        setCount(data.length); // La longitud del array es el número de cursos
      } catch (error) {
        console.error("Error actualizando badge de cursos", error);
      }
    };

    fetchEnrollmentCount();
    
    // El array de dependencias incluye location.pathname
    // Esto significa: "Cada vez que cambie de página, actualiza el contador"
    // Así, si te inscribes en el Catálogo y subes al header, el número se actualiza.
  }, [user, location.pathname]); 

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      {/* Navbar Sticky */}
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center gap-2">
            <div className="bg-blue-600 text-white p-2 rounded-lg">
                <BookOpen size={20} />
            </div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight">
                UTP <span className="text-blue-600">LMS</span>
            </h1>
        </div>

        <div className="flex gap-8 items-center">
          <Link to="/" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
            Catálogo
          </Link>
          
          <Link to="/my-courses" className="text-gray-600 hover:text-blue-600 font-medium relative transition-colors flex items-center gap-1">
            <GraduationCap size={20} />
            Mis Cursos
            {count > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-sm animate-pulse">
                {count}
              </span>
            )}
          </Link>

          <div className="h-6 w-px bg-gray-200 mx-2"></div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-500 font-medium hidden sm:block">
                Hola, {user} {/* Mostramos el username del contexto */}
            </span>
            <button 
                onClick={() => { logout(); navigate("/login"); }} 
                className="text-gray-400 hover:text-red-500 transition-colors p-2 hover:bg-red-50 rounded-full"
                title="Cerrar Sesión"
            >
                <LogOut size={20} />
            </button>
          </div>
        </div>
      </nav>

      <main className="p-6 max-w-6xl mx-auto">
        <Outlet />
      </main>
    </div>
  );
};