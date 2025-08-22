import { useSetState } from 'minimal-shared/hooks';
import { useMemo, useEffect, useCallback } from 'react';

import { setSession } from './utils';
import { JWT_STORAGE_KEY } from './constant';
import { AuthContext } from '../auth-context';

import type { AuthState } from '../../types';

// ----------------------------------------------------------------------

/**
 * NOTE:
 * We only build demo at basic level.
 * Customer will need to do some extra handling yourself if you want to extend the logic and other features...
 */

type Props = {
  children: React.ReactNode;
};

export function AuthProvider({ children }: Props) {
  const { state, setState } = useSetState<AuthState>({ user: null, loading: true,isLogin: false, });

    const setIsLogin = useCallback((isLogin: boolean) => setState({ isLogin }), [setState]);

  const checkUserSession = useCallback(async () => {
    try {
      const accessToken = localStorage.getItem(JWT_STORAGE_KEY);

      if (accessToken) {
        setSession(accessToken);

        // const res = await axios.get(endpoints.auth.me);

        // const { user } = res.data;

        // setState({ user: { ...user, accessToken }, loading: false });

        setIsLogin(true);
        console.log(state.isLogin)

      } else {
        setState({ user: null, loading: false });
      }
    } catch (error) {
      console.error(error);
      setSession(null);
      setIsLogin(false);
      // setState({ user: null, loading: false });
    }
  }, [setState, setIsLogin, state.isLogin]);

  useEffect(() => {
    checkUserSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ----------------------------------------------------------------------

  const checkAuthenticated = state.isLogin ? 'authenticated' : 'unauthenticated';
  
  console.log(checkAuthenticated)

  const status = state.loading ? 'loading' : checkAuthenticated;

  

  const memoizedValue = useMemo(
    () => ({
      user: state.user ? { ...state.user, role: state.user?.role ?? 'admin' } : null,
      checkUserSession,
      loading: status === 'loading',
      authenticated: status === 'authenticated',
      unauthenticated: status === 'unauthenticated',
      isLogin: state.isLogin, 
      setIsLogin
    }),
    [checkUserSession, state.user, status,state.isLogin, setIsLogin]
  );

  return <AuthContext.Provider value={memoizedValue}>{children}</AuthContext.Provider>;
}
