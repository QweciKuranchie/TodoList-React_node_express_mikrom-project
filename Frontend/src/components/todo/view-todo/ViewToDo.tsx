import ToggleToDo from "../../toogle-todo/ToggleToDo";
import DeleteToDo from "../DeleteToDo";
import EditToDo from "../EditToDo";
import "./ViewToDo.css";

function ViewToDo({ tasks, updateTask, deleteTask, showOwner, getOwnerLabel }) {
  return (
    <ul className="task-list">
      {tasks.map((task) => (
        <li key={task.id} className={`task-item ${task.done ? "done" : ""}`}>
          <div className="task-content">
            <h3 className="task-name">{task.name}</h3>
            {task.description && (
              <p className="task-description">{task.description}</p>
            )}
            {showOwner && (
              <p className="task-owner">
                Owner: {getOwnerLabel ? getOwnerLabel(task) : "Unknown"}
              </p>
            )}
            {task.taskId && <span className="task-id">ID: {task.taskId}</span>}
          </div>
          <div className="task-actions">
            <EditToDo task={task} updateTask={updateTask} />
            <ToggleToDo task={task} updateTask={updateTask} />
            <DeleteToDo taskId={task.id} deleteTask={deleteTask} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default ViewToDo;
