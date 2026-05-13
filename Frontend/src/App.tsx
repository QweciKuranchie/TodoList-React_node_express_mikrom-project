import "./App.css";
import ToDo from "./components/todo/ToDo";
import Auth from "./components/auth/Auth";
import { MainProvider } from "./context/MainContext";
import { useAuthContext } from "./components/hooks/useAuthContext";
import ResetPassword from "./components/auth/ResetPassword";

function AppContent() {
  const { isAuthenticated, loading } = useAuthContext();
  const params = new URLSearchParams(window.location.search);
  const resetToken = params.get("reset_token");
  const showReset = Boolean(resetToken);

  if (loading) {
    return (
      <div className="app">
        <h1>To Do List</h1>
        <div>Loading...</div>
      </div>
    );
  }

  if (showReset && resetToken) {
    return (
      <ResetPassword
        token={resetToken}
        onDone={() => {
          window.history.replaceState({}, "", "/");
          window.location.reload();
        }}
      />
    );
  }

  return (
    <div className="app">
      <h1>To Do List</h1>
      {isAuthenticated ? <ToDo /> : <Auth />}
    </div>
  );
}

function App() {
  return (
    <MainProvider>
      <AppContent />
    </MainProvider>
  );
}

export default App;
