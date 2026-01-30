import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AUTH0_ENABLED } from '@/components/auth/AuthProvider';

const AuthCallbackPage = () => {
  const navigate = useNavigate();
  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/dashboard');
    }, 1200);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="rounded-2xl border border-border bg-panel/70 p-8 text-center">
        <h2 className="text-lg font-semibold">Authenticating</h2>
        <p className="mt-2 text-sm text-subtext">
          {AUTH0_ENABLED
            ? 'Securing your session with Auth0...'
            : 'Auth0 is not configured. Redirecting...'}
        </p>
      </div>
    </div>
  );
};

export default AuthCallbackPage;
