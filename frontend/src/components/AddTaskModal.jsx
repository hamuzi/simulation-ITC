function AddTaskModal({
  errorMessage,
  formState,
  isOpen,
  isSubmitting,
  mode,
  onChange,
  onClose,
  onSubmit,
}) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation" onClick={onClose}>
      <div
        aria-labelledby="add-task-title"
        aria-modal="true"
        className="modal"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="modal__header">
          <div>
            <p className="modal__eyebrow">
              {mode === "edit" ? "Edit task" : "New task"}
            </p>
            <h2 id="add-task-title">
              {mode === "edit" ? "Update this task" : "Add a task to the boards"}
            </h2>
          </div>
          <button
            aria-label="Close add task modal"
            className="modal__close"
            disabled={isSubmitting}
            onClick={onClose}
            type="button"
          >
            x
          </button>
        </div>

        <form className="modal__form" onSubmit={onSubmit}>
          <label className="modal__field">
            <span>Title</span>
            <input
              name="title"
              onChange={onChange}
              placeholder="Prepare sprint demo"
              type="text"
              value={formState.title}
            />
          </label>

          <label className="modal__field">
            <span>Description</span>
            <textarea
              name="description"
              onChange={onChange}
              placeholder="Add the key points you want to track for this task."
              rows="4"
              value={formState.description}
            />
          </label>

          {errorMessage ? <p className="modal__error">{errorMessage}</p> : null}

          <div className="modal__actions">
            <button
              className="modal__button modal__button--secondary"
              disabled={isSubmitting}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <button
              className="modal__button modal__button--primary"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting
                ? "Saving..."
                : mode === "edit"
                  ? "Update task"
                  : "Save task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddTaskModal;
