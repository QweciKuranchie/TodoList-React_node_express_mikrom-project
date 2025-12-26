import { TOKEN_KEY } from "../constantes";
import { configuration } from "../constantes/configuration";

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
      localStorage.setItem(TOKEN_KEY, data.token);
      return { success: true };
    }
    return { success: false, message: data.message };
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
      // Auto login after successful registration
      return await login(email, password);
    }
    return { success: false, message: data.message || "Registration failed" };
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
    const response = await fetch(`${configuration.API_BASE_URL}/user/me`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (response.ok) {
      return data;
    }
    return { success: false, message: data.message };
  } catch (error) {
    console.error("Get user error:", error);
    return { success: false, message: "An error occurred during get user" };
  }
};

export const authHelper = {
  login,
  register,
  getUser,
};
