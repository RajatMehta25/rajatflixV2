// App.jsx
import React from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import "./App.css";
import Home from "./Home";
import Root from "./Root";
import Login from "./Login";
import ProtectedRoute from "./ProtectedRoute";
import ContextProvider from "./contextProvider";
import ErrorBoundary from "./ErrorBoundary";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import NewMovieComp from "./NewMovieComp";
const Movies = React.lazy(() => import("./Movies"));

function App() {
  return (
    <div className="App">
      <div className="ambient-bg" aria-hidden="true">
        <span className="orb orb-1" />
        <span className="orb orb-2" />
        <span className="orb orb-3" />
        <span className="grid-overlay" />
      </div>
      <BrowserRouter>
        <ContextProvider>
          <ErrorBoundary>
            <React.Suspense fallback={<div style={{ padding: "2rem" }}>Loading...</div>}>
              <Routes>
                <Route path="/" element={<Root />} />
                <Route path="/login" element={<Login />} />
                {/* protected routes */}
                <Route element={<ProtectedRoute fallbackPath="/login" />}>
                  <Route path="/home" element={<Home />} />
                  <Route path="/movies" element={<Movies />} />
                  <Route path="/movies1" element={<NewMovieComp />} />
                </Route>

                {/* catch-all: redirect to root, which sends users to home or login */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </React.Suspense>
          </ErrorBoundary>
        </ContextProvider>
      </BrowserRouter>

      <ToastContainer />
    </div>
  );
}

export default App;
