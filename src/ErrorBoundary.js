import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("UI error caught by ErrorBoundary:", error, info);
  }

  handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    if (this.state.error) {
      return (
        <div className="glass-panel access-message" style={{ margin: "3rem auto" }}>
          <div className="eyebrow">Something went wrong</div>
          <p style={{ color: "var(--text-secondary)" }}>{this.state.error?.message || "Unexpected error"}</p>
          <button type="button" className="downloadButton" onClick={this.handleReset}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
