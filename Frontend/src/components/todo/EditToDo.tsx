import { useState } from "react";
import { createPortal } from "react-dom";
import "./EditToDo.css";

function EditToDo({ task, updateTask }) {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: task.name,
    description: task.description || "",
    done: task.done || false,
  });

  const handleEditClick = () => {
    setFormData({
      name: task.name,
      description: task.description || "",
      done: task.done || false,
    });
    setIsEditing(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateTask({
      ...task,
      ...formData,
    });
    setIsEditing(false);
  };

  const handleCancel = () => {
    setIsEditing(false);
  };

  return (
    <>
      <button
        onClick={handleEditClick}
        className="edit-trigger-btn"
        aria-label="Edit Task"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
        </svg>
      </button>

      {isEditing &&
        createPortal(
          <div className="edit-modal-overlay">
            <div className="edit-form-container">
              <form onSubmit={handleSave} className="edit-form">
                <div className="edit-modal-header">
                  <h2 className="edit-form-title">Edit Task</h2>
                  <button
                    type="button"
                    className="close-button"
                    onClick={handleCancel}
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

                <div className="edit-form-body">
                  <div className="edit-form-group">
                    <label htmlFor="edit-name">Task Name</label>
                    <input
                      type="text"
                      id="edit-name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="edit-form-group">
                    <label htmlFor="edit-description">Description</label>
                    <textarea
                      id="edit-description"
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows="4"
                    />
                  </div>

                  <div className="edit-form-group checkbox-group">
                    <input
                      type="checkbox"
                      id="edit-done"
                      name="done"
                      checked={formData.done}
                      onChange={handleChange}
                    />
                    <label htmlFor="edit-done">Mark as Completed</label>
                  </div>
                </div>

                <div className="edit-modal-footer">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="edit-cancel-btn"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="edit-save-btn">
                    <span>Save Changes</span>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"></path>
                      <polyline points="17 21 17 13 7 13 7 21"></polyline>
                      <polyline points="7 3 7 8 15 8"></polyline>
                    </svg>
                  </button>
                </div>
              </form>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export default EditToDo;
