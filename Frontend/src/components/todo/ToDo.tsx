import { useState, useEffect, useCallback } from "react";
import ToDoForm from "../todo-form/ToDoForm";
import ViewToDo from "./view-todo/ViewToDo";
import "./ToDo.css";
import { configuration } from "../../constantes/configuration";
import { useAuthContext } from "../hooks/useAuthContext";
import { authFetch } from "../../helpers/api.helper";
import UserManagement from "../users/UserManagement";

function ToDo() {
  const [tasks, setTasks] = useState([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [tasksLoading, setTasksLoading] = useState(false);
  const [tasksError, setTasksError] = useState("");
  const [taskQuery, setTaskQuery] = useState("");
  const [completedFilter, setCompletedFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const { user, logout } = useAuthContext();

  const isAdmin = user?.role === "ADMIN";
  const currentUserId = user?.id;

  const getTaskOwnerLabel = (task) => {
    const owner = task?.user ?? task?.userId;
    if (!owner) return "Unknown";
    if (typeof owner === "string") return owner;
    if (typeof owner === "number") return `#${owner}`;
    if (typeof owner === "object") {
      return owner.email || owner.name || (owner.id ? `#${owner.id}` : "Unknown");
    }
    return "Unknown";
  };

  const loadTasks = useCallback(async () => {
    setTasksLoading(true);
    setTasksError("");

    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("limit", String(limit));
      if (completedFilter === "completed") {
        params.set("completed", "true");
      } else if (completedFilter === "open") {
        params.set("completed", "false");
      }
      if (dateFilter) {
        params.set("date", dateFilter);
      }
      if (taskQuery.trim()) {
        params.set("search", taskQuery.trim());
      }

      const res = await authFetch(
        `${configuration.API_BASE_URL}/todos?${params.toString()}`,
        {
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || data?.message || "Failed to fetch tasks");
      }
      if (Array.isArray(data)) {
        setTasks(data);
        setTotal(data.length);
        setTotalPages(1);
      } else {
        const items = Array.isArray(data?.data) ? data.data : [];
        const meta = data?.meta ?? {};
        const pages = Math.max(1, Number(meta.totalPages ?? 1) || 1);
        setTasks(items);
        setTotal(Number(meta.total ?? items.length) || items.length);
        setTotalPages(pages);
        if (page > pages) {
          setPage(pages);
        }
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch tasks";
      setTasksError(message);
    } finally {
      setTasksLoading(false);
    }
  }, [page, limit, completedFilter, dateFilter, taskQuery]);

  // Fetch tasks from backend
  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const refreshAfterMutation = () => {
    if (page !== 1) {
      setPage(1);
    } else {
      loadTasks();
    }
  };

  const addTask = async (task) => {
    try {
      const response = await authFetch(`${configuration.API_BASE_URL}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(task),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to add task");
      }

      await response.json();
      refreshAfterMutation();
    } catch (err) {
      console.error("Error adding task:", err.message);
      // You might want to add some UI feedback here
    }
  };

  const updateTask = (updatedTask) => {
    const { id, ...data } = updatedTask;
    authFetch(`${configuration.API_BASE_URL}/tasks/${updatedTask.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to update task");
        return res.json();
      })
      .then(() => refreshAfterMutation())
      .catch((err) => console.error("Error updating task:", err));
  };

  const deleteTask = (taskId) => {
    authFetch(`${configuration.API_BASE_URL}/tasks/${taskId}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to delete task");
        return res.json();
      })
      .then(() => refreshAfterMutation())
      .catch((err) => console.error("Error deleting task:", err));
  };

  return (
    <>
      <div className="todo-header">
        <div className="todo-title-group">
          <h1 className="todo-title">{isAdmin ? "All Tasks" : "My Tasks"}</h1>
          {user?.role && (
            <span className={`role-pill ${isAdmin ? "admin" : "user"}`}>
              {user.role}
            </span>
          )}
        </div>
        <p>{user?.email}</p>
        <button className="logout-button" onClick={logout}>
          Logout
        </button>
      </div>
      <div className="todo-actions">
        <button onClick={() => setIsFormOpen(true)} className="add-task-button">
          Add New Task
        </button>
        <div className="todo-filters">
          <input
            type="search"
            placeholder={isAdmin ? "Search all tasks..." : "Search tasks..."}
            value={taskQuery}
            onChange={(e) => {
              setTaskQuery(e.target.value);
              setPage(1);
            }}
          />
          <select
            value={completedFilter}
            onChange={(e) => {
              setCompletedFilter(e.target.value);
              setPage(1);
            }}
          >
            <option value="all">All</option>
            <option value="completed">Completed</option>
            <option value="open">Open</option>
          </select>
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => {
              setDateFilter(e.target.value);
              setPage(1);
            }}
          />
          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setPage(1);
            }}
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
          <button
            type="button"
            className="clear-filters"
            onClick={() => {
              setTaskQuery("");
              setCompletedFilter("all");
              setDateFilter("");
              setPage(1);
            }}
          >
            Clear
          </button>
        </div>
      </div>
      <div className="todo-meta">
        <span>
          Showing {tasks.length} of {total} tasks
        </span>
      </div>
      <ToDoForm
        addTask={addTask}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
      />
      {tasksError && <div className="tasks-error">{tasksError}</div>}
      {tasksLoading ? (
        <div className="tasks-loading">Loading tasks...</div>
      ) : (
        <ViewToDo
          tasks={tasks}
          updateTask={updateTask}
          deleteTask={deleteTask}
          showOwner={isAdmin}
          getOwnerLabel={getTaskOwnerLabel}
        />
      )}
      <div className="pagination">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
        >
          Prev
        </button>
        <span>
          Page {page} of {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
        >
          Next
        </button>
      </div>
      {isAdmin && <UserManagement currentUserId={currentUserId} />}
    </>
  );
}

export default ToDo;
