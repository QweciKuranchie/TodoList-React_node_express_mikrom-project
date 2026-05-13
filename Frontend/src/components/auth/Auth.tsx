import { useState } from "react";
import Login from "./Login";
import Register from "./Register";
import ForgotPassword from "./ForgotPassword";

function Auth() {
  const [mode, setMode] = useState("login");

  return (
    <div className="auth-container">
      {mode === "login" && (
        <Login
          onToggleForm={() => setMode("register")}
          onForgot={() => setMode("forgot")}
        />
      )}
      {mode === "register" && (
        <Register onToggleForm={() => setMode("login")} />
      )}
      {mode === "forgot" && <ForgotPassword onBack={() => setMode("login")} />}
    </div>
  );
}

export default Auth;
