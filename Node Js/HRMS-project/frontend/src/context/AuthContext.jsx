import { createContext, useContext, useEffect, useState } from "react";
import api from "../api/axios.js";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("hrms_auth");
    if (saved) {
      const parsed = JSON.parse(saved);
      setUser(parsed.user);
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    const authData = response.data;
    localStorage.setItem("hrms_auth", JSON.stringify(authData));
    setUser(authData.user);
    return authData;
  };

  const register = async (payload) => {
    const response = await api.post("/auth/register", payload);
    const authData = response.data;
    localStorage.setItem("hrms_auth", JSON.stringify(authData));
    setUser(authData.user);
    return authData;
  };

  const logout = () => {
    localStorage.removeItem("hrms_auth");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
