import { api } from "@/convex/_generated/api";
import { useAuthActions } from "@convex-dev/auth/react";
import { useConvexAuth, useQuery } from "convex/react";
import { useEffect, useState } from "react";

export function useAuth() {
  const { isLoading: isAuthLoading, isAuthenticated } = useConvexAuth();
  const user = useQuery(api.users.currentUser);
  const { signIn, signOut } = useAuthActions();
  const [lastActivity, setLastActivity] = useState(Date.now());

  // Track user activity to refresh session
  useEffect(() => {
    const updateActivity = () => setLastActivity(Date.now());
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => {
      document.addEventListener(event, updateActivity, true);
    });

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, updateActivity, true);
      });
    };
  }, []);

  // Enhanced logging and state management
  console.log("useAuth:", { 
    isAuthLoading, 
    isAuthenticated, 
    user: user ? `${user.email || user.name || 'anonymous'}` : 'null',
    userLoading: user === undefined && isAuthenticated,
    userQueryResult: user,
    rawAuthState: { isAuthLoading, isAuthenticated }
  });

  // More robust authentication check
  const isFullyAuthenticated = isAuthenticated && (user !== undefined || !isAuthLoading);
  const isStable = !isAuthLoading;

  return {
    isLoading: isAuthLoading,
    isAuthenticated: isFullyAuthenticated,
    user,
    signIn,
    signOut,
    authStable: isStable,
  };
}
