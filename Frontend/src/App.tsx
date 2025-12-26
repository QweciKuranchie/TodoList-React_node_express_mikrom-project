import "./App.css";
import ToDo from "./components/todo/ToDo";
import Auth from "./components/auth/Auth";
import { MainProvider } from "./context/MainContext";
import { useAuthContext } from "./components/hooks/useAuthContext";

function AppContent() {
  const { isAuthenticated, loading } = useAuthContext();

  if (loading) {
    return (
      <div className="app">
        <h1>To Do List</h1>
        <div>Loading...</div>
      </div>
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
