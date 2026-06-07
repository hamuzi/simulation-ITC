import { formatTaskDate } from "../utils/taskUtils";

function TaskCard({
  isBusy,
  onDeleteTask,
  onEditTask,
  onPinTask,
  onToggleTask,
  task,
}) {
  const isCompleted = task.status === "completed";

  return (
    <article className={`task-card${task.pinned ? " task-card--pinned" : ""}`}>
      <div className="task-card__topline">
        <div className="task-card__meta">
          <span className={`task-card__status task-card__status--${task.status}`}>
            {task.status}
          </span>
          {task.pinned ? <span className="task-card__pin-badge">Pinned</span> : null}
        </div>
        <label className="task-card__toggle">
          <input
            checked={isCompleted}
            disabled={isBusy}
            onChange={() => onToggleTask(task.id)}
            type="checkbox"
          />
          <span>{isCompleted ? "Completed" : "Mark complete"}</span>
        </label>
      </div>

      <h3>{task.title}</h3>
      <p>{task.description || "No description provided for this task yet."}</p>
      <p className="task-card__timestamp">
        Created: {formatTaskDate(task.created_at)}
      </p>

      <div className="task-card__actions">
        <button
          className="task-card__button task-card__button--pin"
          disabled={isBusy}
          onClick={() => onPinTask(task.id, !task.pinned)}
          type="button"
        >
          {task.pinned ? "Unpin" : "Pin"}
        </button>
        <button
          className="task-card__button task-card__button--edit"
          disabled={isBusy}
          onClick={() => onEditTask(task)}
          type="button"
        >
          Edit
        </button>
        <button
          className="task-card__button task-card__button--delete"
          disabled={isBusy}
          onClick={() => onDeleteTask(task.id)}
          type="button"
        >
          Delete
        </button>
      </div>
    </article>
  );
}

export default TaskCard;
