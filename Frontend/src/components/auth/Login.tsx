import { useState } from "react";
import "./Auth.css";
import { authHelper } from "../../helpers/auth.helper";
import { useAuthContext } from "../hooks/useAuthContext";

function Login({ onToggleForm, onForgot }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const { login } = authHelper;
  const { refreshUser } = useAuthContext();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const result = await login(email, password);
      if (result.success) {
        // Refresh user state to update UI immediately
        await refreshUser();
      } else {
        setError(result.message || "Invalid credentials");
      }
    } catch (err) {
      setError("An error occurred during login");
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form">
        <h2>Welcome Back</h2>
        {error && <div className="error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>
          <button type="submit">Sign In</button>
          <button
            type="button"
            onClick={onForgot}
            className="toggle-button"
          >
            Forgot password?
          </button>
          <button
            type="button"
            onClick={onToggleForm}
            className="toggle-button"
          >
            Don't have an account? Sign up
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
