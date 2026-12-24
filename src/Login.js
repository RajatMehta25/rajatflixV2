// Login.js
import React, { useCallback, useContext, useEffect, useRef } from "react";
import { auth, db } from "./firebase";
import { GoogleAuthProvider, getRedirectResult, signInWithPopup } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { AuthContext } from "./context";
import { useNavigate, useLocation } from "react-router-dom";
import { toast, Zoom } from "react-toastify";
import { format, addDays } from "date-fns";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser, setLoading } = useContext(AuthContext) || {};

  // Prevents React StrictMode from executing getRedirectResult twice
  const isProcessing = useRef(false);

  const destination = location.state?.from?.pathname || "/home";

  // Unified helper function to handle database registration, state updates, and navigation
  const handleUserSession = useCallback(
    async (result) => {
      if (!result?.user) return false;

      const firebaseUser = result.user;
      const now = new Date();

      try {
        const userDocRef = doc(db, "Users", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);

        if (!userDoc.exists()) {
          await setDoc(userDocRef, {
            email: firebaseUser.email,
            name: firebaseUser.displayName,
            photo: firebaseUser.photoURL,
            paidUser: false,
            paidON: format(now, "dd-MM-yyyy HH:mm:ss a"),
            expiryTime: format(addDays(now, 1), "dd-MM-yyyy"),
            lastLogin: format(now, "dd-MM-yyyy HH:mm:ss a"),
            firstLogin: format(now, "dd-MM-yyyy HH:mm:ss a"),
          });
        } else {
          await updateDoc(userDocRef, {
            lastLogin: format(now, "dd-MM-yyyy HH:mm:ss a"),
          });
        }

        setUser?.(firebaseUser);
        setLoading?.(false);
        navigate(destination, { replace: true });
        toast.success("Logged In Successfully!", { transition: Zoom, theme: "dark" });
        return true;
      } catch (error) {
        console.error("Firestore sync failed:", error);
        setLoading?.(false);
        toast.error("Failed to sync user data", { transition: Zoom, theme: "dark" });
        return false;
      }
    },
    [destination, navigate, setLoading, setUser],
  );

  // Send already-authenticated users straight to the app
  useEffect(() => {
    if (user) navigate(destination, { replace: true });
  }, [user, destination, navigate]);

  const signInWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    const result = await signInWithPopup(auth, provider);
    return handleUserSession(result);
  }, [handleUserSession]);

  useEffect(() => {
    if (isProcessing.current) return;
    isProcessing.current = true;

    setLoading?.(true);

    getRedirectResult(auth)
      .then(async (result) => {
        if (result) {
          await handleUserSession(result);
        } else {
          setLoading?.(false);
        }
      })
      .catch(async (error) => {
        console.error("Redirect auth error:", error.message);
        // If mobile/embedded browsers block the redirect cookie, fall back to Popup.
        if (
          error.code === "auth/auth-domain-config-required" ||
          error.code === "auth/operation-not-supported-in-this-environment"
        ) {
          console.warn("Redirect auth blocked; attempting popup fallback.");
          try {
            await signInWithGoogle();
            return;
          } catch (popupError) {
            console.error("Popup fallback failed:", popupError);
          }
        } else {
          toast.error("Failed to log in with Google", { transition: Zoom, theme: "dark" });
        }
        setLoading?.(false);
      });
  }, [handleUserSession, signInWithGoogle, setLoading]);

  const google = async () => {
    setLoading?.(true);
    try {
      const success = await signInWithGoogle();
      if (!success) setLoading?.(false);
    } catch (error) {
      console.error("Google sign-in failed:", error);
      setLoading?.(false);
      if (error.code !== "auth/popup-closed-by-user") {
        toast.error("Failed to log in with Google", { transition: Zoom, theme: "dark" });
      }
    }
  };

  return (
    <div className="LoginContainer">
      <div>
        <img src="rajatflix.png" alt="RajatFlix logo" />
      </div>
      <div className="GoogleContainer" onClick={google} role="button" tabIndex={0} onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && google()}>
        <img className="googleImage" src="googleSignin.png" alt="google sign in" />
        <div className="SignIn">Sign In</div>
      </div>
    </div>
  );
};

export default Login;
