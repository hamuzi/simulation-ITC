import { useEffect, useState } from "react";
import AddTaskModal from "./components/AddTaskModal";
import Sidebar from "./components/Sidebar";
import TaskBoard from "./components/TaskBoard";
import {
  buildTaskPayload,
  extractApiErrorMessage,
  filterTasksByStatus,
  sortTasks,
  validateTaskForm,
} from "./utils/taskUtils";

const INITIAL_FORM_STATE = {
  title: "",
  description: "",
};
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:8000";

function App() {
  const [tasks, setTasks] = useState([]);
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedSort, setSelectedSort] = useState("newest");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formState, setFormState] = useState(INITIAL_FORM_STATE);
  const [formError, setFormError] = useState("");
  const [modalMode, setModalMode] = useState("create");
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [seedResultMessage, setSeedResultMessage] = useState("");
  const [busyTaskIds, setBusyTaskIds] = useState([]);

  const filteredTasks = filterTasksByStatus(tasks, selectedFilter);
  const visibleTasks = sortTasks(filteredTasks, selectedSort);

  useEffect(() => {
    loadTasks();
  }, []);

  async function loadTasks() {
    setIsLoading(true);
    setRequestError("");

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/`);
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(extractApiErrorMessage(payload));
      }

      setTasks(payload);
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setIsLoading(false);
    }
  }

  function openTaskModal() {
    setModalMode("create");
    setEditingTaskId(null);
    setFormState(INITIAL_FORM_STATE);
    setFormError("");
    setIsModalOpen(true);
  }

  function closeTaskModal() {
    setIsModalOpen(false);
    setFormState(INITIAL_FORM_STATE);
    setFormError("");
    setModalMode("create");
    setEditingTaskId(null);
  }

  function handleFormChange(event) {
    const { name, value } = event.target;

    setFormState((currentFormState) => ({
      ...currentFormState,
      [name]: value,
    }));

    if (formError) {
      setFormError("");
    }
  }

  async function handleTaskSubmit(event) {
    event.preventDefault();

    const validationError = validateTaskForm(formState);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setIsSubmitting(true);
    setFormError("");
    setRequestError("");

    const url =
      modalMode === "edit"
        ? `${API_BASE_URL}/tasks/${editingTaskId}`
        : `${API_BASE_URL}/tasks/`;
    const method = modalMode === "edit" ? "PUT" : "POST";

    try {
      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(buildTaskPayload(formState)),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(extractApiErrorMessage(payload));
      }

      setTasks((currentTasks) =>
        modalMode === "edit"
          ? currentTasks.map((task) => (task.id === payload.id ? payload : task))
          : [...currentTasks, payload],
      );
      closeTaskModal();
    } catch (error) {
      setFormError(error.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleEditTask(task) {
    setModalMode("edit");
    setEditingTaskId(task.id);
    setFormState({
      title: task.title,
      description: task.description,
    });
    setFormError("");
    setRequestError("");
    setIsModalOpen(true);
  }

  async function handleTaskToggle(taskId) {
    const task = tasks.find((currentTask) => currentTask.id === taskId);
    if (!task) {
      return;
    }

    setBusyTaskIds((currentTaskIds) => [...currentTaskIds, taskId]);
    setRequestError("");

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: task.status === "completed" ? "active" : "completed",
        }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(extractApiErrorMessage(payload));
      }

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === payload.id ? payload : currentTask,
        ),
      );
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setBusyTaskIds((currentTaskIds) =>
        currentTaskIds.filter((currentTaskId) => currentTaskId !== taskId),
      );
    }
  }

  async function handleTaskPin(taskId, pinned) {
    setBusyTaskIds((currentTaskIds) => [...currentTaskIds, taskId]);
    setRequestError("");

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/pin`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pinned }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(extractApiErrorMessage(payload));
      }

      setTasks((currentTasks) =>
        currentTasks.map((currentTask) =>
          currentTask.id === payload.id ? payload : currentTask,
        ),
      );
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setBusyTaskIds((currentTaskIds) =>
        currentTaskIds.filter((currentTaskId) => currentTaskId !== taskId),
      );
    }
  }

  async function handleDeleteTask(taskId) {
    if (!window.confirm("Delete this task?")) {
      return;
    }

    setBusyTaskIds((currentTaskIds) => [...currentTaskIds, taskId]);
    setRequestError("");

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
        method: "DELETE",
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(extractApiErrorMessage(payload));
      }

      setTasks((currentTasks) =>
        currentTasks.filter((currentTask) => currentTask.id !== taskId),
      );
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setBusyTaskIds((currentTaskIds) =>
        currentTaskIds.filter((currentTaskId) => currentTaskId !== taskId),
      );
    }
  }

  async function handleSeedTasks() {
    setIsSeeding(true);
    setRequestError("");
    setSeedResultMessage("");
    const startedAt = performance.now();

    try {
      const response = await fetch(`${API_BASE_URL}/tasks/seed`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ count: 1000 }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(extractApiErrorMessage(payload));
      }

      await loadTasks();
      const totalDurationMs = Math.round((performance.now() - startedAt) * 100) / 100;

      setSeedResultMessage(
        `Added ${payload.created_count} tasks. API: ${payload.duration_ms} ms. Total refresh: ${totalDurationMs} ms.`,
      );
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setIsSeeding(false);
    }
  }

  function isUpdatingTask(taskId) {
    return busyTaskIds.includes(taskId);
  }

  return (
    <div className="app-shell">
      <Sidebar
        isSeeding={isSeeding}
        onAddTaskClick={openTaskModal}
        onFilterChange={setSelectedFilter}
        onSeedTasksClick={handleSeedTasks}
        onSortChange={setSelectedSort}
        seedResultMessage={seedResultMessage}
        selectedFilter={selectedFilter}
        selectedSort={selectedSort}
      />

      <main className="workspace">
        <section className="workspace__hero">
          <p className="workspace__eyebrow">Task management prototype</p>
          <h1>Stay on top of your tasks.</h1>
          <p className="workspace__summary">
            Add, pin, sort, complete, and delete tasks through the API-backed
            task board, then change the filter from the sidebar to focus on the
            exact task state you want to review.
          </p>
          {requestError ? <p className="workspace__alert">{requestError}</p> : null}
          {isLoading ? <p className="workspace__status">Loading tasks...</p> : null}
        </section>

        <section className="board-grid">
          <TaskBoard
            title="Tasks"
            accent="coral"
            emptyMessage="Tasks will appear here as soon as you add them."
            isUpdatingTask={isUpdatingTask}
            onDeleteTask={handleDeleteTask}
            onEditTask={handleEditTask}
            onPinTask={handleTaskPin}
            onToggleTask={handleTaskToggle}
            subtitle={`Showing: ${selectedFilter} | Sort: ${selectedSort}`}
            tasks={visibleTasks}
          />
        </section>
      </main>

      <AddTaskModal
        errorMessage={formError}
        formState={formState}
        isOpen={isModalOpen}
        isSubmitting={isSubmitting}
        mode={modalMode}
        onChange={handleFormChange}
        onClose={closeTaskModal}
        onSubmit={handleTaskSubmit}
      />
    </div>
  );
}

export default App;
