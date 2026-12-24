import React, { Component } from "react";
import Spline from "@splinetool/react-spline";

// Spline only renders its `children` while the 3D scene is loading, so keep
// app content as a sibling overlay instead of passing it into Spline.
class SplineBackground extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.warn("Spline scene failed to load:", error);
  }

  render() {
    if (this.state.failed) return null;
    return <Spline style={{ position: "absolute", inset: 0 }} scene="https://prod.spline.design/b9OIZgR8qpM3YAr3/scene.splinecode" />;
  }
}

export default function HomeWrapper({ children }) {
  return (
    <div style={{ position: "relative", minHeight: "100vh" }}>
      <SplineBackground />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}
