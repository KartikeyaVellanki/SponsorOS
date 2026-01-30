import { Auth0Provider } from '@auth0/auth0-react';
import { ReactNode } from 'react';

export const AUTH0_ENABLED = Boolean(
  import.meta.env.VITE_AUTH0_DOMAIN && import.meta.env.VITE_AUTH0_CLIENT_ID,
);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  if (!AUTH0_ENABLED) {
    return <>{children}</>;
  }

  return (
    <Auth0Provider
      domain={import.meta.env.VITE_AUTH0_DOMAIN}
      clientId={import.meta.env.VITE_AUTH0_CLIENT_ID}
      authorizationParams={{
        redirect_uri:
          import.meta.env.VITE_AUTH0_CALLBACK_URL || `${window.location.origin}/auth/callback`,
        audience: import.meta.env.VITE_AUTH0_AUDIENCE,
        scope: 'openid profile email',
      }}
      cacheLocation="localstorage"
      useRefreshTokens
    >
      {children}
    </Auth0Provider>
  );
};
