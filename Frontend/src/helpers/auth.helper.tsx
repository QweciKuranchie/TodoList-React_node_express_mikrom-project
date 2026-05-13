import { TOKEN_KEY, REFRESH_TOKEN_KEY } from "../constantes";
import { configuration } from "../constantes/configuration";
import { authFetch, clearTokens, setTokens } from "./api.helper";

const login = async (email, password) => {
  try {
    const response = await fetch(`${configuration.API_BASE_URL}/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      setTokens(data.accessToken, data.refreshToken);
      return { success: true };
    }
    return { success: false, message: data.message || data.error };
  } catch (error) {
    console.error("Login error:", error);
    return { success: false, message: "An error occurred during login" };
  }
};

const register = async (email, password) => {
  try {
    const response = await fetch(`${configuration.API_BASE_URL}/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      setTokens(data.accessToken, data.refreshToken);
      return { success: true };
    }
    return { success: false, message: data.message || data.error || "Registration failed" };
  } catch (error) {
    console.error("Registration error:", error);
    return {
      success: false,
      message: "An error occurred during registration",
    };
  }
};

const getUser = async () => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      return null;
    }
    const response = await authFetch(`${configuration.API_BASE_URL}/user/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();

    if (response.ok) {
      return data;
    }
    if (response.status === 401) {
      clearTokens();
    }
    return { success: false, message: data.message || data.error };
  } catch (error) {
    console.error("Get user error:", error);
    return { success: false, message: "An error occurred during get user" };
  }
};

const forgotPassword = async (email) => {
  try {
    const response = await fetch(`${configuration.API_BASE_URL}/forgot-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email }),
    });

    const data = await response.json();

    if (response.ok) {
      return { success: true, message: data.message };
    }
    return { success: false, message: data.message || data.error };
  } catch (error) {
    return { success: false, message: "Unable to send reset email" };
  }
};

const resetPassword = async (token, password) => {
  try {
    const response = await fetch(`${configuration.API_BASE_URL}/reset-password`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token, password }),
    });

    const data = await response.json();

    if (response.ok) {
      return { success: true, message: data.message };
    }
    return { success: false, message: data.message || data.error };
  } catch (error) {
    return { success: false, message: "Unable to reset password" };
  }
};

const logout = async () => {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (refreshToken) {
    try {
      await fetch(`${configuration.API_BASE_URL}/logout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
      });
    } catch (error) {
      // ignore logout errors
    }
  }
  clearTokens();
};

export const authHelper = {
  login,
  register,
  getUser,
  logout,
  forgotPassword,
  resetPassword,
};