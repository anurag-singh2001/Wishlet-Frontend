"use client";

import React, { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import Script from "next/script";
import { Capacitor } from "@capacitor/core";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui";
import { claimWishes, getMe, GOOGLE_CLIENT_ID, signInWithGoogle } from "@/lib/auth-api";
import { clearSession, getSession, saveSession } from "@/lib/auth-token";
import { describeSignInError } from "./auth-errors";
import { nativeGoogleSignIn, nativeGoogleSignOut } from "@/lib/native/google-signin";
import { listOwnedWishes } from "@/lib/wish-tokens";
import { sessionReducer } from "./session-state";
import { clearDraft } from "@/features/builder/lib/draft-storage";
import { AuthContext, type AuthContextValue } from "./use-auth";

export function AuthProvider({ children }: { children: React.ReactNode }): React.ReactElement {
  const toast = useToast();
  const queryClient = useQueryClient();
  const [state, dispatch] = useReducer(sessionReducer, { status: "loading" });
  const { status } = state;
  const user = state.status === "signedIn" ? state.user : null;
  const [native, setNative] = useState(false);
  const [gisReady, setGisReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Asks `/me` about one session; answers for any other session are ignored. */
  const loadMe = useCallback((token: string, dropIfRejected: boolean): void => {
    getMe(token)
      .then((fresh) => dispatch({ type: "me", token, user: fresh }))
      .catch((err: unknown) => {
        if (!dropIfRejected || !(err instanceof Error) || err.message !== "UNAUTHORIZED") return;
        if (getSession()?.token !== token) return;
        clearSession();
        dispatch({ type: "meRejected", token });
      });
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNative(Capacitor.isNativePlatform());
    const session = getSession();
    if (!session) {
      dispatch({ type: "signedOut" });
      return;
    }
    dispatch({ type: "signedIn", session });
    loadMe(session.token, true);
  }, [loadMe]);

  const onCredential = useCallback(
    async (credential: string): Promise<void> => {
      setSigningIn(true);
      setError(null);
      try {
        const session = await signInWithGoogle(credential);
        saveSession(session);
        queryClient.removeQueries({ queryKey: ["admin"] });
        // Whatever the last account loaded must be gone before this one is shown.
        queryClient.removeQueries({ queryKey: ["my-wishes"] });
        dispatch({ type: "signedIn", session });
        loadMe(session.token, false);
        let claimed = 0;
        const local = listOwnedWishes().map(({ slug, token }) => ({ slug, token }));
        if (local.length > 0) {
          try {
            claimed = await claimWishes(local);
          } catch {
            // wishes stay on this device; they can be claimed on the next sign-in
          }
        }
        void queryClient.invalidateQueries({ queryKey: ["my-wishes"] });
        toast(
          claimed > 0
            ? `Signed in. ${claimed} ${claimed === 1 ? "wish" : "wishes"} saved to your account`
            : `Signed in as ${session.user.name || session.user.email}`,
        );
      } catch (err) {
        const message = describeSignInError(err);
        if (message) {
          setError(message);
          toast(message);
        }
      } finally {
        setSigningIn(false);
      }
    },
    [loadMe, queryClient, toast],
  );

  const handler = useRef(onCredential);
  useEffect(() => {
    handler.current = onCredential;
  }, [onCredential]);

  const initGis = useCallback((): void => {
    if (!window.google) return;
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (res) => void handler.current(res.credential),
      auto_select: false,
      ux_mode: "popup",
      itp_support: true,
    });
    setGisReady(true);
  }, []);

  const signOut = useCallback((): void => {
    clearSession();
    clearDraft();
    window.google?.accounts.id.disableAutoSelect();
    if (Capacitor.isNativePlatform()) void nativeGoogleSignOut();
    dispatch({ type: "signedOut" });
    queryClient.removeQueries({ queryKey: ["admin"] });
    // Removed, not only refreshed: the next account must not see this list.
    queryClient.removeQueries({ queryKey: ["my-wishes"] });
    toast("Signed out");
  }, [queryClient, toast]);

  const signIn = useCallback(async (): Promise<void> => {
    let idToken: string;
    setError(null);
    setSigningIn(true);
    try {
      idToken = await nativeGoogleSignIn();
    } catch (err) {
      setSigningIn(false);
      const message = describeSignInError(err);
      if (message) {
        setError(message);
        toast(message);
      }
      return;
    }
    await handler.current(idToken);
  }, [toast]);

  /** The server rejected our session: drop it; the caller sends the user to sign in. */
  const expireSession = useCallback((): void => {
    clearSession();
    dispatch({ type: "signedOut" });
    queryClient.removeQueries({ queryKey: ["admin"] });
    queryClient.removeQueries({ queryKey: ["my-wishes"] });
    toast("Please sign in again");
  }, [queryClient, toast]);

  const value = useMemo<AuthContextValue>(
    () => ({ user, status, native, gisReady, signingIn, error, signOut, signIn, expireSession }),
    [user, status, native, gisReady, signingIn, error, signOut, signIn, expireSession],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      {!native && status !== "loading" && (
        <Script
          src="https://accounts.google.com/gsi/client"
          strategy="afterInteractive"
          onReady={initGis}
        />
      )}
    </AuthContext.Provider>
  );
}
