function DeleteToDo({ taskId, deleteTask }) {
    const handleDelete = () => {
      deleteTask(taskId);
    };
  
    return (
      <button 
        onClick={handleDelete}
        className="delete-btn"
      >
        🗑️
      </button>
    );
  }
  
  export default DeleteToDo;