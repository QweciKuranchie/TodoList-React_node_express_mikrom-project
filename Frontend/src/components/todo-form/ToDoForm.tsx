import { useState } from "react";
import "./ToDoForm.css";

function ToDoForm({ addTask, isOpen, onClose }) {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    taskId: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const newTask = {
      name: formData.name,
      description: formData.description,
      taskId: formData.taskId || undefined,
      done: false,
    };

    addTask(newTask);
    setFormData({
      name: "",
      description: "",
      taskId: "",
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="task-form-container">
        <form onSubmit={handleSubmit} className="task-form">
          <div className="modal-header">
            <h2 className="form-title">Create New Task</h2>
            <button
              type="button"
              className="close-button"
              onClick={onClose}
              aria-label="Close"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          <div className="form-body">
            <div className="form-group">
              <label htmlFor="name">Task Name</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="What needs to be done?"
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <div className="input-wrapper">
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Add details about this task..."
                  rows="4"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="taskId">
                Task ID <span className="optional">(Optional)</span>
              </label>
              <div className="input-wrapper">
                <input
                  type="text"
                  id="taskId"
                  name="taskId"
                  value={formData.taskId}
                  onChange={handleChange}
                  placeholder="e.g., T-123"
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="cancel-button" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="submit-button">
              <span>Add Task</span>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ToDoForm;
