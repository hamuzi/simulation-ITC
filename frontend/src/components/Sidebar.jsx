const FILTER_OPTIONS = [
  { value: "all", label: "All tasks" },
  { value: "active", label: "Active tasks" },
  { value: "completed", label: "Completed tasks" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
];

function Sidebar({
  isSeeding,
  onAddTaskClick,
  onFilterChange,
  onSeedTasksClick,
  onSortChange,
  seedResultMessage,
  selectedFilter,
  selectedSort,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar__panel">
        <p className="sidebar__eyebrow">Controls</p>
        <h2>Task actions</h2>
        <p className="sidebar__copy">
          Add a task, sort the list, and generate a large batch to check response
          time.
        </p>

        <button className="sidebar__button" type="button" onClick={onAddTaskClick}>
          Add task
        </button>
        <button
          className="sidebar__button sidebar__button--secondary"
          disabled={isSeeding}
          onClick={onSeedTasksClick}
          type="button"
        >
          {isSeeding ? "Generating..." : "Apply 1000 tasks"}
        </button>
        {seedResultMessage ? (
          <p className="sidebar__feedback">{seedResultMessage}</p>
        ) : null}
      </div>

      <div className="sidebar__panel">
        <p className="sidebar__eyebrow">Filter board</p>
        <h2>Visible results</h2>
        <div className="filter-list" role="radiogroup" aria-label="Task filters">
          {FILTER_OPTIONS.map((option) => {
            const isSelected = option.value === selectedFilter;

            return (
              <label
                className={`filter-option${isSelected ? " filter-option--selected" : ""}`}
                key={option.value}
              >
                <input
                  checked={isSelected}
                  name="task-filter"
                  onChange={() => onFilterChange(option.value)}
                  type="radio"
                  value={option.value}
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="sidebar__panel">
        <p className="sidebar__eyebrow">Sort order</p>
        <h2>Creation time</h2>
        <div className="filter-list" role="radiogroup" aria-label="Task sort order">
          {SORT_OPTIONS.map((option) => {
            const isSelected = option.value === selectedSort;

            return (
              <label
                className={`filter-option${isSelected ? " filter-option--selected" : ""}`}
                key={option.value}
              >
                <input
                  checked={isSelected}
                  name="task-sort"
                  onChange={() => onSortChange(option.value)}
                  type="radio"
                  value={option.value}
                />
                <span>{option.label}</span>
              </label>
            );
          })}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
