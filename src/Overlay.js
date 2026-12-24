import React from "react";

const Overlay = ({ channel, delay = "10" }) => {
  const [showOverlay, setShowOverlay] = React.useState(Boolean(channel));

  React.useEffect(() => {
    if (!channel) {
      setShowOverlay(false);
      return undefined;
    }
    setShowOverlay(true);
    const timer = setTimeout(() => setShowOverlay(false), delay * 1000);
    return () => clearTimeout(timer);
  }, [channel]);

  if (!showOverlay) return null;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        zIndex: 2,
        background: "rgba(5, 7, 17, 0.55)",
        backdropFilter: "blur(22px) saturate(160%)",
        WebkitBackdropFilter: "blur(22px) saturate(160%)",
      }}
      aria-live="polite"
    >
      <div className="glass-panel" style={{ padding: "1.1rem 2.25rem", borderRadius: "999px" }}>
        <span className="animated-text glow-text" style={{ fontSize: "1.25rem", fontWeight: 700 }}>
          Welcome to RajatFlix · Loading…
        </span>
      </div>
    </div>
  );
};

export default Overlay;
