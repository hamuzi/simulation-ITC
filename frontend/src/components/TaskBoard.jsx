import TaskCard from "./TaskCard";

function TaskBoard({
  accent,
  emptyMessage,
  isUpdatingTask,
  onDeleteTask,
  onEditTask,
  onPinTask,
  onToggleTask,
  subtitle,
  tasks,
  title,
}) {
  return (
    <section className={`task-board task-board--${accent}`}>
      <header className="task-board__header">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        <span className="task-board__count">{tasks.length}</span>
      </header>

      <div className="task-board__content">
        {tasks.length === 0 ? (
          <div className="task-board__empty">
            <p>{emptyMessage}</p>
          </div>
        ) : (
          tasks.map((task) => (
            <TaskCard
              isBusy={isUpdatingTask(task.id)}
              key={task.id}
              onDeleteTask={onDeleteTask}
              onEditTask={onEditTask}
              onPinTask={onPinTask}
              onToggleTask={onToggleTask}
              task={task}
            />
          ))
        )}
      </div>
    </section>
  );
}

export default TaskBoard;
