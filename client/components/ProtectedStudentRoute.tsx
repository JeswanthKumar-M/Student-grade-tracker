import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface ProtectedStudentRouteProps {
  children: React.ReactNode;
}

export function ProtectedStudentRoute({ children }: ProtectedStudentRouteProps) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = () => {
      const studentAuth = localStorage.getItem('studentAuth');
      
      if (!studentAuth) {
        setIsAuthenticated(false);
        navigate('/student/login');
        return;
      }

      try {
        const authData = JSON.parse(studentAuth);
        const loginTime = new Date(authData.loginTime);
        const now = new Date();
        const hoursDiff = (now.getTime() - loginTime.getTime()) / (1000 * 3600);

        // Session expires after 8 hours
        if (hoursDiff > 8) {
          localStorage.removeItem('studentAuth');
          setIsAuthenticated(false);
          navigate('/student/login');
          return;
        }

        setIsAuthenticated(true);
      } catch (error) {
        localStorage.removeItem('studentAuth');
        setIsAuthenticated(false);
        navigate('/student/login');
      }
    };

    checkAuth();
  }, [navigate]);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto"></div>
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
