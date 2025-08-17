import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface ProtectedTeacherRouteProps {
  children: React.ReactNode;
}

export function ProtectedTeacherRoute({ children }: ProtectedTeacherRouteProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      const teacherAuth = localStorage.getItem('teacherAuth');
      
      if (!teacherAuth) {
        setIsAuthenticated(false);
        navigate('/teacher/login');
        return;
      }

      try {
        const authData = JSON.parse(teacherAuth);
        const loginTime = new Date(authData.loginTime);
        const now = new Date();
        const hoursDiff = (now.getTime() - loginTime.getTime()) / (1000 * 3600);

        // Session expires after 8 hours
        if (hoursDiff > 8) {
          localStorage.removeItem('teacherAuth');
          setIsAuthenticated(false);
          navigate('/teacher/login');
          return;
        }

        setIsAuthenticated(true);
      } catch (error) {
        localStorage.removeItem('teacherAuth');
        setIsAuthenticated(false);
        navigate('/teacher/login');
      }
    };

    checkAuth();
  }, [navigate]);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-slate-600">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect to login
  }

  return <>{children}</>;
}
