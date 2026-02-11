import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, Circle, ArrowLeft } from 'lucide-react';
import { coursesApi } from '../api/axios';

// Definimos las interfaces según los DTOs del Backend
interface Task {
  id: number;
  title: string;
  completed: boolean;
}

interface CourseDetailData {
  id: number;
  title: string;
  description: string;
  enrolled: boolean;
  tasks: Task[];
}

export const CourseDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Estados locales
  const [course, setCourse] = useState<CourseDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState(false); // Para el botón de inscribir
  const [error, setError] = useState<string | null>(null);

  // 1. Cargar datos del curso al montar
  useEffect(() => {
    const fetchCourseDetail = async () => {
      try {
        setIsLoading(true);
        // El backend ya devuelve si estoy inscrito y el estado de las tareas
        const { data } = await coursesApi.get<CourseDetailData>(`/courses/${id}`);
        setCourse(data);
      } catch (err) {
        console.error("Error cargando curso:", err);
        setError("No se pudo cargar la información del curso.");
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchCourseDetail();
  }, [id]);

  // 2. Lógica de Inscripción / Retiro
  const handleEnrollmentToggle = async () => {
    if (!course) return;
    setIsActionLoading(true);

    try {
      if (course.enrolled) {
        // Retirarse
        await coursesApi.delete(`/me/enrollments/${course.id}`);
        setCourse(prev => prev ? { ...prev, enrolled: false } : null);
      } else {
        // Inscribirse
        await coursesApi.post(`/me/enrollments/${course.id}`);
        setCourse(prev => prev ? { ...prev, enrolled: true } : null);
      }
    } catch (error) {
      alert("Hubo un error al procesar tu solicitud.");
    } finally {
      setIsActionLoading(false);
    }
  };

  // 3. Lógica de Tareas (Checkbox)
  const handleTaskToggle = async (taskId: number) => {
    if (!course) return;

    // ACTUALIZACIÓN OPTIMISTA:
    // Actualizamos la UI primero para que se sienta instantáneo
    const updatedTasks = course.tasks.map(t => 
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    
    setCourse(prev => prev ? { ...prev, tasks: updatedTasks } : null);

    try {
      // Llamada al backend en segundo plano
      await coursesApi.post(`/me/tasks/${taskId}/toggle`);
    } catch (error) {
      // Si falla, revertimos el cambio (Rollback visual)
      console.error("Error al marcar tarea", error);
      const revertedTasks = course.tasks.map(t => 
        t.id === taskId ? { ...t, completed: !t.completed } : t
      );
      setCourse(prev => prev ? { ...prev, tasks: revertedTasks } : null);
      alert("No se pudo actualizar el estado de la tarea.");
    }
  };

  // Cálculos de Progreso
  const completedTasksCount = course?.tasks.filter(t => t.completed).length || 0;
  const totalTasks = course?.tasks.length || 0;
  const progress = totalTasks > 0 ? Math.round((completedTasksCount / totalTasks) * 100) : 0;

  // Renderizados de Carga y Error
  if (isLoading) return <div className="flex justify-center p-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div></div>;
  if (error || !course) return <div className="text-center p-10 text-red-500">{error || "Curso no encontrado"}</div>;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <button 
        onClick={() => navigate(-1)} 
        className="flex items-center text-gray-500 text-sm mb-4 hover:text-gray-800 transition-colors"
      >
        <ArrowLeft size={16} className="mr-1" /> Volver
      </button>
      
      {/* Header del Curso */}
      <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{course.title}</h1>
          <p className="text-gray-600 mt-3 text-lg leading-relaxed">{course.description}</p>
        </div>
        
        <button 
          onClick={handleEnrollmentToggle}
          disabled={isActionLoading}
          className={`px-6 py-3 rounded-lg font-bold shadow-sm transition-all whitespace-nowrap min-w-[140px] flex justify-center ${
            course.enrolled 
            ? 'bg-white text-red-600 border border-red-200 hover:bg-red-50' 
            : 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-md'
          }`}
        >
          {isActionLoading ? (
             <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-current"></div>
          ) : (
             course.enrolled ? 'Retirarme' : 'Inscribirme'
          )}
        </button>
      </div>

      {/* Sección de Contenido */}
      <div className="mt-8">
        {course.enrolled ? (
          <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
              <h2 className="text-2xl font-bold text-gray-800">Tu Progreso</h2>
              
              {/* Barra de Progreso */}
              <div className="flex items-center gap-4 w-full sm:w-auto">
                <div className="w-full sm:w-48 bg-gray-100 rounded-full h-3 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ease-out ${
                        progress === 100 ? 'bg-green-500' : 'bg-blue-500'
                    }`} 
                    style={{ width: `${progress}%` }}
                  ></div>
                </div>
                <span className="text-lg font-bold text-gray-700 min-w-[3rem] text-right">{progress}%</span>
              </div>
            </div>

            <div className="space-y-3">
              {course.tasks.length === 0 && (
                <p className="text-gray-400 italic text-center py-4">Este curso aún no tiene tareas asignadas.</p>
              )}
              
              {course.tasks.map(task => (
                <div 
                  key={task.id} 
                  onClick={() => handleTaskToggle(task.id)}
                  className={`flex items-center p-4 rounded-lg border cursor-pointer transition-all duration-200 group ${
                    task.completed 
                        ? 'bg-gray-50 border-gray-100' 
                        : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-sm'
                  }`}
                >
                  <div className={`mr-4 transition-colors ${
                      task.completed ? 'text-green-500' : 'text-gray-300 group-hover:text-blue-500'
                  }`}>
                    {task.completed 
                        ? <CheckCircle className="fill-current" size={24} /> 
                        : <Circle size={24} strokeWidth={1.5} />
                    }
                  </div>
                  <span className={`text-lg transition-colors ${
                      task.completed ? "text-gray-400 line-through decoration-gray-300" : "text-gray-700 font-medium"
                  }`}>
                    {task.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          // Estado: No inscrito
          <div className="bg-blue-50 p-8 rounded-xl border border-blue-100 text-center">
            <h3 className="text-xl font-bold text-blue-900 mb-2">Contenido Protegido</h3>
            <p className="text-blue-700 mb-6">Debes inscribirte en este curso para ver las lecciones y realizar el seguimiento de tus tareas.</p>
            <button 
                onClick={handleEnrollmentToggle}
                className="text-blue-600 font-bold hover:underline"
            >
                Inscribirme ahora
            </button>
          </div>
        )}
      </div>
    </div>
  );
};