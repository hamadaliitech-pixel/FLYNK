import { createContext, useContext, useEffect, useState } from "react";

import {
  login as loginRequest,
  signup as signupRequest,
  checkAuth,
  logout as logoutRequest,
} from "../api/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyUser = async () => {
      try {
        const data = await checkAuth();
        setUser(data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    verifyUser();
  }, []);

  const login = async (credentials) => {
    const data = await loginRequest(credentials);
    setUser(data.user);
    return data;
  };

  const signup = async (userData) => {
    const data = await signupRequest(userData);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    const data = await logoutRequest();
    setUser(null);
    return data;
  };

 const updateUser = (updatedUser) => {
  setUser((prev) => ({ ...prev, ...updatedUser }));
};

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        updateUser
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
