// Home.js
import React, { useContext, useEffect, useState, useCallback } from "react";
import Header from "./Header";
import MoviesBox from "./MoviesBox";
import { auth, db, getMessagingInstance } from "./firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { AuthContext } from "./context";
import { ScaleLoader } from "react-spinners";
import { toast, Zoom } from "react-toastify";
import { getToken, onMessage } from "firebase/messaging";
import { parse, isAfter, endOfDay } from "date-fns";
import Disclaimer from "./Disclaimer";
import ErrorBoundary from "./ErrorBoundary";
import { useNavigate } from "react-router-dom";

const Message = ({ image, title, body }) => (
  <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
    {image ? <img src={image} style={{ width: 100, height: 100, borderRadius: 16 }} alt="" /> : null}
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      <div style={{ fontSize: "1.5rem" }}>{title}</div>
      <div>{body}</div>
    </div>
  </div>
);

const Home = () => {
  const { user, setUser, loading, setLoading, authResolved } = useContext(AuthContext);
  const [userDetails, setUserDetails] = useState({});
  const [userDataLoading, setUserDataLoading] = useState(Boolean(user?.uid));
  const navigate = useNavigate();

  // Fetch user details once we have an authenticated user
  const fetchUserData = useCallback(
    async (uid) => {
      if (!uid) return;
      try {
        setUserDataLoading(true);
        setLoading?.(true);
        const docRef = doc(db, "Users", uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserDetails(docSnap.data());
        } else {
          setUserDetails({});
          console.warn("User document not found for uid:", uid);
        }
      } catch (err) {
        console.error("fetchUserData error:", err);
      } finally {
        setUserDataLoading(false);
        setLoading?.(false);
      }
    },
    [setLoading],
  );

  // When auth is resolved and user exists, fetch user data.
  useEffect(() => {
    if (!authResolved) return;
    if (user?.uid) {
      fetchUserData(user.uid);
    } else {
      setUserDetails({});
      setUserDataLoading(false);
    }
  }, [authResolved, user, fetchUserData]);

  // Request / store FCM token once per user (only when supported and permission is granted)
  useEffect(() => {
    let active = true;
    const doRequestToken = async () => {
      if (!user?.uid) return;
      try {
        const messagingInstance = await getMessagingInstance();
        if (!active || !messagingInstance) return;
        if (typeof Notification !== "undefined" && Notification.permission !== "granted") {
          const permission = await Notification.requestPermission();
          if (permission !== "granted") return;
        }
        const token = await getToken(messagingInstance, { vapidKey: process.env.REACT_APP_VAPID_KEY });
        if (token && active) {
          await setDoc(
            doc(db, "PUSH", user.uid),
            {
              PushToken: token,
              userAgent: window.navigator.userAgent,
              updatedAt: new Date().toISOString(),
            },
            { merge: true },
          );
        }
      } catch (err) {
        console.warn("FCM token error:", err);
      }
    };

    doRequestToken();
    return () => {
      active = false;
    };
  }, [user?.uid]);

  // Listen for incoming messages once
  useEffect(() => {
    let active = true;
    let unsubscribe = null;
    getMessagingInstance()
      .then((messagingInstance) => {
        if (!active || !messagingInstance) return;
        unsubscribe = onMessage(messagingInstance, (payload) => {
          const { title, body, image } = payload.notification || {};
          toast(<Message image={image} title={title} body={body} />, {
            position: "top-right",
            autoClose: 5000,
            hideProgressBar: false,
            pauseOnHover: true,
            draggable: true,
            theme: "dark",
            transition: Zoom,
          });
        });
      })
      .catch((error) => console.warn("FCM onMessage unavailable:", error));

    return () => {
      active = false;
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser?.(null);
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // expiryTime format expected "dd-MM-yyyy" (no time). Valid through the end of that day.
  const checkExpiryTime = (expiryTimeStr) => {
    if (!expiryTimeStr) return false;
    try {
      const expiryDate = parse(expiryTimeStr, "dd-MM-yyyy", new Date());
      if (isNaN(expiryDate.getTime())) return false;
      return !isAfter(new Date(), endOfDay(expiryDate));
    } catch (err) {
      console.error("Expiry parse error:", err);
      return false;
    }
  };

  if (!authResolved || loading || userDataLoading) {
    return (
      <div className="app-loading">
        <ScaleLoader />
      </div>
    );
  }

  // expiryTime drives both the free trial and paid access; it must be set by a trusted backend in production.
  const hasAccess = checkExpiryTime(userDetails?.expiryTime);
  return (
    <div>
      <Header userDetails={userDetails} handleLogout={handleLogout} />
      <ErrorBoundary>
        {hasAccess ? (
          <>
            <MoviesBox />
            <Disclaimer />
          </>
        ) : (
          <div className="glass-panel access-message">
            <div className="eyebrow">Access Expired</div>
            <div className="glow-text">Free Trial is Over.</div>
          </div>
        )}
      </ErrorBoundary>
    </div>
  );
};

export default Home;
