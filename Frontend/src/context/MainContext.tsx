import { createContext, useState, useEffect, useCallback } from "react";
import { authHelper } from "../helpers/auth.helper";
import { TOKEN_KEY } from "../constantes";
import { clearTokens } from "../helpers/api.helper";

export const MainContext = createContext(null);

export const MainProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { getUser } = authHelper;

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setIsAuthenticated(false);
      setUser(null);
      setLoading(false);
      return;
    }

    const userData = await getUser();
    // Check if userData is valid (not null and not an error object with success: false)
    if (userData && userData.success !== false) {
      setUser(userData);
      setIsAuthenticated(true);
    } else {
      setIsAuthenticated(false);
      setUser(null);
      clearTokens();
    }
    setLoading(false);
  }, [getUser]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const logout = () => {
    authHelper.logout();
    setIsAuthenticated(false);
    setUser(null);
  };

  return (
    <MainContext.Provider
      value={{ isAuthenticated, user, logout, refreshUser, loading }}
    >
      {children}
    </MainContext.Provider>
  );
};
