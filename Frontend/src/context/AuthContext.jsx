import { createContext, useContext, useEffect, useState } from "react";
import API from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [loggedOut, setLoggedOut] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await API.get("/auth/me");
        setUser(response.data.user);
      } catch {
        localStorage.removeItem("token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const startSession = ({ token, user }) => {
    localStorage.setItem("token", token);
    setUser(user);
    setLoggedOut(false);
    return user;
  };

  const login = async (email, password) => {
    const response = await API.post("/auth/login", { email, password });
    return startSession(response.data);
  };


  const register = async (name, email, password) => {
    const response = await API.post("/auth/register", { name, email, password });
    return startSession(response.data);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
    setLoggedOut(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loggedOut,
        login,
        register,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
