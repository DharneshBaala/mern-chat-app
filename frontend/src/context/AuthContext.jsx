import { createContext, useCallback, useEffect, useState } from "react";
import { authService } from "../services/authService";
import { userService } from "../services/userService";
import { extractErrorMessage } from "../services/api";

export const AuthContext = createContext(null);

const TOKEN_KEY = "talkative_token";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [loading, setLoading] = useState(true);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    let active = true;

    const verifySession = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      if (!storedToken) {
        if (active) setLoading(false);
        return;
      }

      try {
        const res = await authService.getMe();
        if (active && res?.user) {
          setUser(res.user);
        } else if (active) {
          clearSession();
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setLoading(false);
      }
    };

    verifySession();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const register = async (formData) => {
    try {
      const res = await authService.register(formData);
      persistSession(res.token, res.user);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Registration failed."));
    }
  };

  const login = async (credentials) => {
    try {
      const res = await authService.login(credentials);
      persistSession(res.token, res.user);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Invalid credentials."));
    }
  };

  const logout = async () => {
    try {
      if (localStorage.getItem(TOKEN_KEY)) {
        await authService.logout();
      }
    } catch {
      // Clear local session regardless of server response
    } finally {
      clearSession();
    }
  };

  const updateProfile = async (formData) => {
    try {
      const res = await userService.updateProfile(formData);
      setUser(res.user);
      return res;
    } catch (error) {
      throw new Error(extractErrorMessage(error, "Failed to update profile."));
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        register,
        login,
        logout,
        updateProfile,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
