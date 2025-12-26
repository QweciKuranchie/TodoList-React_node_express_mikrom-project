import { useState, useEffect } from "react";
import ToDoForm from "../todo-form/ToDoForm";
import ViewToDo from "./view-todo/ViewToDo";
import "./ToDo.css";
import { configuration } from "../../constantes/configuration";
import { useAuthContext } from "../hooks/useAuthContext";
import { TOKEN_KEY } from "../../constantes";

function ToDo() {
  const [tasks, setTasks] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { user, logout } = useAuthContext();

  const token = localStorage.getItem(TOKEN_KEY);
  // Fetch tasks from backend
  useEffect(() => {
    if (!token) return;

    fetch(`${configuration.API_BASE_URL}/tasks`, {
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error("Failed to fetch tasks");
        }
        return res.json();
      })
      .then((data) => {
        setTasks(Array.isArray(data) ? data : []);
      })
      .catch((err) => console.error("Error fetching tasks:", err));
  }, [token]);

  const addTask = async (task) => {
    if (!token) return;

    try {
      const response = await fetch(`${configuration.API_BASE_URL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(task),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to add task");
      }

      const newTask = await response.json();
      console.log("New task from server:", newTask); // Debug log
      setTasks((prev) => [...prev, newTask]);
    } catch (err) {
      console.error("Error adding task:", err.message);
      // You might want to add some UI feedback here
    }
  };

  const updateTask = (updatedTask) => {
    if (!token) return;

    const { id, ...data } = updatedTask;
    fetch(`${configuration.API_BASE_URL}/tasks/${updatedTask.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(data),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update task");
        return res.json();
      })
      .then((newTask) =>
        setTasks((tasks) =>
          tasks.map((task) => (task.id === newTask.id ? newTask : task))
        )
      )
      .catch((err) => console.error("Error updating task:", err));
  };

  const deleteTask = (taskId) => {
    if (!token) return;

    fetch(`${configuration.API_BASE_URL}/tasks/${taskId}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to delete task");
        return res.json();
      })
      .then(() =>
        setTasks((tasks) => tasks.filter((task) => task.id !== taskId))
      )
      .catch((err) => console.error("Error deleting task:", err));
  };

  return (
    <>
      <div className="todo-header">
        <h1 className="todo-title">My Tasks</h1>
        <p>{user?.email} </p>
        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </div>
      <button onClick={() => setIsFormOpen(true)} className="add-task-button">
        Add New Task
      </button>
      <ToDoForm
        addTask={addTask}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
      />
      <ViewToDo tasks={tasks} updateTask={updateTask} deleteTask={deleteTask} />
    </>
  );
}

export default ToDo;
