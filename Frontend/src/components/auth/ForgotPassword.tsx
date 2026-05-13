import { useState } from "react";
import "./Auth.css";
import { authHelper } from "../../helpers/auth.helper";

function ForgotPassword({ onBack }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const result = await authHelper.forgotPassword(email);
      if (result.success) {
        setMessage(result.message);
      } else {
        setError(result.message || "Unable to send reset email");
      }
    } catch (err) {
      setError("Unable to send reset email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form">
        <h2>Forgot Password</h2>
        {error && <div className="error">{error}</div>}
        {message && <div className="success">{message}</div>}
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
          <button type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
          <button type="button" onClick={onBack} className="toggle-button">
            Back to login
          </button>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;
