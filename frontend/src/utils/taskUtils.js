/**
 * Filter tasks by the requested board state.
 *
 * @param {Array<{ status: "active" | "completed" }>} tasks - Current task list.
 * @param {"all" | "active" | "completed"} status - Requested filter state.
 * @returns {Array<{ status: "active" | "completed" }>}
 */
export function filterTasksByStatus(tasks, status) {
  if (status === "all") {
    return tasks;
  }

  return tasks.filter((task) => task.status === status);
}

/**
 * Sort tasks so pinned items stay first, then apply creation time ordering.
 *
 * @param {Array<{ pinned: boolean, created_at: string }>} tasks - Visible task list.
 * @param {"newest" | "oldest"} sortOrder - Requested creation-time sort direction.
 * @returns {Array<{ pinned: boolean, created_at: string }>}
 */
export function sortTasks(tasks, sortOrder) {
  return [...tasks].sort((leftTask, rightTask) => {
    if (leftTask.pinned !== rightTask.pinned) {
      return leftTask.pinned ? -1 : 1;
    }

    const leftTime = new Date(leftTask.created_at).getTime();
    const rightTime = new Date(rightTask.created_at).getTime();

    return sortOrder === "oldest" ? leftTime - rightTime : rightTime - leftTime;
  });
}

/**
 * Check whether task form values meet the UI validation rules.
 *
 * @param {{ title: string, description: string }} formValues - Task values from the modal form.
 * @returns {string}
 */
export function validateTaskForm(formValues) {
  const title = formValues.title.trim();
  const description = formValues.description.trim();

  if (title.length < 3 || title.length > 50) {
    return "Title must be between 3 and 50 characters.";
  }

  if (description.length < 5 || description.length > 1500) {
    return "Description must be between 5 and 1500 characters.";
  }

  return "";
}

/**
 * Convert modal form state into the API payload format.
 *
 * @param {{ title: string, description: string }} formValues - Task values from the modal form.
 * @returns {{ title: string, description: string }}
 */
export function buildTaskPayload(formValues) {
  return {
    title: formValues.title.trim(),
    description: formValues.description.trim(),
  };
}

/**
 * Format an ISO creation timestamp for display inside a task card.
 *
 * @param {string} createdAt - Task creation time in ISO format.
 * @returns {string}
 */
export function formatTaskDate(createdAt) {
  return new Date(createdAt).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

/**
 * Extract a readable error message from a failed API response.
 *
 * @param {unknown} payload - JSON payload returned by the API.
 * @returns {string}
 */
export function extractApiErrorMessage(payload) {
  if (typeof payload === "string" && payload.trim()) {
    return payload;
  }

  if (payload && typeof payload === "object") {
    const detail = payload.detail;

    if (typeof detail === "string" && detail.trim()) {
      return detail;
    }

    if (Array.isArray(detail) && detail.length > 0) {
      return detail
        .map((item) => {
          if (item && typeof item === "object" && typeof item.msg === "string") {
            return item.msg;
          }

          return "Validation error.";
        })
        .join(" ");
    }
  }

  return "Something went wrong while talking to the API.";
}
