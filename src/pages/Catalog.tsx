import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { coursesApi } from '../api/axios'; // Asegúrate que la ruta sea correcta

// Definimos el tipo de dato que viene del Backend (DTO)
interface Course {
  id: number;
  title: string;
  description: string;
  enrolled: boolean;
}

interface CatalogProps {
  showOnlyEnrolled?: boolean;
}

export const Catalog = ({ showOnlyEnrolled = false }: CatalogProps) => {
  // Estado local para manejar la data de esta página
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCourses = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Lógica Senior: Decidimos qué endpoint usar según la prop
        // Si quiero "Mis Cursos" -> /me/enrollments
        // Si quiero "Catálogo" -> /courses
        const endpoint = showOnlyEnrolled ? '/me/enrollments' : '/courses';
        
        const { data } = await coursesApi.get<Course[]>(endpoint);
        setCourses(data);
      } catch (err) {
        console.error("Error al cargar cursos:", err);
        setError("Hubo un problema al cargar el listado de cursos.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
  }, [showOnlyEnrolled]); // Se ejecuta de nuevo si cambias de ruta

  // Renderizado condicional para estados de carga y error
  if (isLoading) return (
    <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
    </div>
  );

  if (error) return <div className="text-center mt-10 text-red-500">{error}</div>;

  if (courses.length === 0) return (
    <div className="text-center mt-10 p-8 bg-gray-50 rounded-lg">
        <p className="text-gray-500 text-lg">
            {showOnlyEnrolled 
                ? "Aún no te has inscrito en ningún curso." 
                : "No hay cursos disponibles en el sistema."}
        </p>
        {showOnlyEnrolled && (
            <Link to="/" className="text-blue-600 font-bold hover:underline mt-2 inline-block">
                Ir al Catálogo para inscribirme
            </Link>
        )}
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-6">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">
            {showOnlyEnrolled ? 'Mis Aprendizajes' : 'Catálogo Disponible'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
            <div key={course.id} className="bg-white rounded-lg shadow border border-gray-100 p-5 flex flex-col justify-between hover:shadow-lg transition-shadow duration-300">
            <div>
                <div className="flex justify-between items-start">
                    <h3 className="text-lg font-bold text-gray-800 mb-2">{course.title}</h3>
                    {/* Badge de inscrito */}
                    {course.enrolled && !showOnlyEnrolled && (
                        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full font-semibold">
                            Inscrito
                        </span>
                    )}
                </div>
                <p className="text-gray-500 text-sm mb-4 line-clamp-3">{course.description}</p>
            </div>
            
            <div className="flex justify-between items-center mt-4 border-t pt-4 border-gray-100">
                <span className={`text-xs px-2 py-1 rounded font-medium ${
                    course.enrolled ? 'bg-green-100 text-green-700' : 'bg-blue-50 text-blue-700'
                }`}>
                {course.enrolled ? 'En progreso' : 'Disponible'}
                </span>
                
                <Link 
                    to={`/course/${course.id}`} 
                    className="text-blue-600 hover:text-blue-800 text-sm font-bold flex items-center gap-1 transition-colors"
                >
                {course.enrolled ? 'Continuar' : 'Ver Detalle'} →
                </Link>
            </div>
            </div>
        ))}
        </div>
    </div>
  );
};