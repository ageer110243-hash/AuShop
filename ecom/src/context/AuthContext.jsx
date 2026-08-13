import React, { createContext, useContext, useEffect, useState } from "react";
import * as authService from "../services/authService";
import { getToken, clearToken } from "../utils/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // restoring session on first load
  const [authModal, setAuthModal] = useState({ isOpen: false, mode: "login" });

  // On first load, if a token is already saved (from a previous visit),
  // ask the backend who it belongs to — this is what keeps you logged in
  // across page refreshes.
  useEffect(() => {
    const token = getToken();
    if (!token) {
      setIsLoading(false);
      return;
    }
    authService
      .getCurrentUser()
      .then((currentUser) => setUser(currentUser))
      .catch(() => clearToken()) // token expired/invalid — silently log out
      .finally(() => setIsLoading(false));
  }, []);

  const openLogin = () => setAuthModal({ isOpen: true, mode: "login" });
  const openRegister = () => setAuthModal({ isOpen: true, mode: "register" });
  const closeAuthModal = () => setAuthModal((prev) => ({ ...prev, isOpen: false }));
  const switchMode = (mode) => setAuthModal((prev) => ({ ...prev, mode }));

  const login = async (credentials) => {
    const loggedInUser = await authService.login(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (details) => {
    const newUser = await authService.register(details);
    setUser(newUser);
    return newUser;
  };

  const loginWithGoogle = async (credential) => {
    const loggedInUser = await authService.googleAuth(credential);
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const forgotPassword = (email) => authService.forgotPassword(email);

  const value = {
    user,
    isLoggedIn: Boolean(user),
    isLoading,
    authModal,
    openLogin,
    openRegister,
    closeAuthModal,
    switchMode,
    login,
    register,
    loginWithGoogle,
    logout,
    forgotPassword,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside an <AuthProvider>");
  }
  return context;
}
