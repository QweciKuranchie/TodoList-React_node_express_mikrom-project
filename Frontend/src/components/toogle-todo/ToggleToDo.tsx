function ToggleToDo({ task, updateTask }) {
    const handleToggle = () => {
      updateTask({
        ...task,
        done: !task.done
      });
    };
  
    return (
      <button 
        onClick={handleToggle}
        className={`status-btn ${task.done ? 'done' : ''}`}
      >
        {task.done ? '✓' : '○'}
      </button>
    );
  }
  
  export default ToggleToDo;