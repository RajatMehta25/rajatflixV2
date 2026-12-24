// Root.js
import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "./context";

const Root = () => {
  const { user } = useContext(AuthContext);
  return <Navigate to={user ? "/home" : "/login"} replace />;
};

export default Root;
