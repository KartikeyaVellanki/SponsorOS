import { useAuth0 } from '@auth0/auth0-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const AuthControls = () => {
  const { loginWithRedirect, logout, isAuthenticated, user, isLoading } = useAuth0();

  if (isLoading) {
    return <Badge>Auth loading</Badge>;
  }

  return (
    <div className="flex items-center gap-2">
      {isAuthenticated ? (
        <>
          <Badge variant="accent">{user?.email || 'Authenticated'}</Badge>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => logout({ logoutParams: { returnTo: window.location.origin } })}
          >
            Log out
          </Button>
        </>
      ) : (
        <Button variant="ghost" size="sm" onClick={() => loginWithRedirect()}>
          Log in (Auth0)
        </Button>
      )}
    </div>
  );
};
