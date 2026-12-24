// contextProvider.js
import React, { useEffect, useMemo, useState } from "react";
import { AuthContext } from "./context";
import { auth, getAnalyticsInstanceAsync } from "./firebase";
import LoadingCard from "./LoadingCard";
import { setUserId } from "firebase/analytics";

const ContextProvider = ({ children }) => {
  const [user, setUser] = useState(null); // store user object or null
  const [authResolved, setAuthResolved] = useState(false); // initial firebase check done
  const [loading, setLoading] = useState(false); // optional global loading flag

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(
      (firebaseUser) => {
        setUser((prev) => (prev?.uid === firebaseUser?.uid ? prev : firebaseUser || null));
        setAuthResolved(true);
      },
      (error) => {
        console.error("Auth state listener error:", error);
        setAuthResolved(true);
      },
    );
    return () => unsubscribe();
  }, []);

  // Keep Analytics identity in sync with auth state (and clear it on sign-out).
  useEffect(() => {
    if (!authResolved) return;
    let active = true;
    getAnalyticsInstanceAsync().then((instance) => {
      if (active && instance) setUserId(instance, user?.uid ?? null);
    });
    return () => {
      active = false;
    };
  }, [authResolved, user?.uid]);

  const value = useMemo(() => ({ user, setUser, authResolved, loading, setLoading }), [user, authResolved, loading]);
  if (!authResolved) return <LoadingCard />;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export default ContextProvider;
