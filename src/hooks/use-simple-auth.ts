import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useState, useEffect } from "react";
import { Id } from "@/convex/_generated/dataModel";

export function useSimpleAuth() {
  const [sessionId, setSessionId] = useState<Id<"sessions"> | null>(() => {
    // Get session from localStorage
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("auth-session");
      return stored ? (stored as Id<"sessions">) : null;
    }
    return null;
  });

  const currentUser = useQuery(
    api.simpleAuth.getCurrentUser,
    sessionId ? { sessionId } : "skip"
  );

  const signUpMutation = useMutation(api.simpleAuth.signUp);
  const signInMutation = useMutation(api.simpleAuth.signIn);
  const signInAsGuestMutation = useMutation(api.simpleAuth.signInAsGuest);
  const signOutMutation = useMutation(api.simpleAuth.signOut);
  const requestPasswordResetMutation = useMutation(api.simpleAuth.requestPasswordReset);
  const resetPasswordMutation = useMutation(api.simpleAuth.resetPassword);

  const signUp = async (email: string, password: string, name?: string) => {
    try {
      const result = await signUpMutation({ email, password, name });
      setSessionId(result.sessionId);
      localStorage.setItem("auth-session", result.sessionId);
      return result;
    } catch (error) {
      throw error;
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const result = await signInMutation({ email, password });
      setSessionId(result.sessionId);
      localStorage.setItem("auth-session", result.sessionId);
      return result;
    } catch (error) {
      throw error;
    }
  };

  const signInAsGuest = async () => {
    try {
      const result = await signInAsGuestMutation({});
      setSessionId(result.sessionId);
      localStorage.setItem("auth-session", result.sessionId);
      return result;
    } catch (error) {
      throw error;
    }
  };

  const signOut = async () => {
    if (sessionId) {
      try {
        await signOutMutation({ sessionId });
      } catch (error) {
        console.error("Error signing out:", error);
      }
    }
    setSessionId(null);
    localStorage.removeItem("auth-session");
  };

  const requestPasswordReset = async (email: string) => {
    try {
      const result = await requestPasswordResetMutation({ email });
      return result;
    } catch (error) {
      throw error;
    }
  };

  const resetPassword = async (token: string, newPassword: string) => {
    try {
      const result = await resetPasswordMutation({ token, newPassword });
      return result;
    } catch (error) {
      throw error;
    }
  };

  const isAuthenticated = !!currentUser && !currentUser.isAnonymous;
  const isGuest = !!currentUser && currentUser.isAnonymous;
  const isLoading = sessionId !== null && currentUser === undefined;

  return {
    currentUser,
    isAuthenticated,
    isGuest,
    isLoading,
    signUp,
    signIn,
    signInAsGuest,
    signOut,
    requestPasswordReset,
    resetPassword,
  };
}