import { useAuth0 } from '@auth0/auth0-react';
import { useEffect } from 'react';
import { AUTH0_ENABLED } from './AuthProvider';

export const AuthTokenBridge = () => {
  const { isAuthenticated, getAccessTokenSilently, isLoading } = useAuth0();

  useEffect(() => {
    if (!AUTH0_ENABLED || isLoading) return;
    const loadToken = async () => {
      if (!isAuthenticated) {
        localStorage.removeItem('sponsoros-auth-token');
        return;
      }
      const audience = import.meta.env.VITE_AUTH0_AUDIENCE;
      const token = await getAccessTokenSilently(
        audience ? { authorizationParams: { audience } } : undefined,
      );
      localStorage.setItem('sponsoros-auth-token', token);
    };
    loadToken();
  }, [isAuthenticated, isLoading, getAccessTokenSilently]);

  return null;
};
