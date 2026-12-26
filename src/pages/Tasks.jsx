import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { addXP } from "../utils/xp";

import {
  Plus,
  Search,
  CheckCircle2,
  Circle,
  Trash2,
  Pencil,
  CalendarDays,
  Flag,
  ListTodo,
  Clock3,
  Trophy,
  Sparkles,
  X,
  Save,
  Filter,
  ArrowUpDown,
  AlertTriangle,
  Target,
  Zap,
} from "lucide-react";

const STORAGE_KEY = "focusflow_tasks";

const priorityOrder = {
  High: 3,
  Medium: 2,
  Low: 1,
};

const priorityStyles = {
  High: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  Medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Low: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

function readTasks() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(saved)) return [];

    return saved
      .filter(
        (task) =>
          task &&
          typeof task === "object" &&
          task.id !== undefined
      )
      .map((task) => ({
        ...task,
        name: String(task.name || ""),
        priority: ["High", "Medium", "Low"].includes(
          task.priority
        )
          ? task.priority
          : "Medium",
        completed: Boolean(task.completed),
        dueDate: task.dueDate || "",
        createdAt: task.createdAt || null,

        // Old completed tasks should not earn XP again.
        xpAwarded:
          task.xpAwarded === true ||
          task.completed === true,
      }));
  } catch {
    return [];
  }
}

function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(
    2,
    "0"
  );
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  if (!dateString) return "No deadline";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "No deadline";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function Tasks() {
  const [tasks, setTasks] = useState(readTasks);

  const [taskName, setTaskName] = useState("");
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sortBy, setSortBy] = useState("Newest");

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editPriority, setEditPriority] = useState("Medium");
  const [editDueDate, setEditDueDate] = useState("");

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasks)
      );
    } catch {
      setToast({
        title: "Storage Error",
        message: "Unable to save tasks in this browser.",
      });
    }
  }, [tasks]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(null), 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const today = getToday();

  const completedCount = tasks.filter(
    (task) => task.completed
  ).length;

  const activeCount = tasks.length - completedCount;

  const overdueCount = tasks.filter(
    (task) =>
      !task.completed &&
      task.dueDate &&
      task.dueDate < today
  ).length;

  const completionPercentage = tasks.length
    ? Math.round(
        (completedCount / tasks.length) * 100
      )
    : 0;

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    if (filter === "Active") {
      result = result.filter((task) => !task.completed);
    }

    if (filter === "Completed") {
      result = result.filter((task) => task.completed);
    }

    if (filter === "Overdue") {
      result = result.filter(
        (task) =>
          !task.completed &&
          task.dueDate &&
          task.dueDate < today
      );
    }

    if (search.trim()) {
      const query = search.toLowerCase().trim();

      result = result.filter((task) =>
        task.name.toLowerCase().includes(query)
      );
    }

    result.sort((a, b) => {
      if (sortBy === "Priority") {
        return (
          priorityOrder[b.priority] -
          priorityOrder[a.priority]
        );
      }

      if (sortBy === "Due Date") {
        return (
          (a.dueDate || "9999-12-31").localeCompare(
            b.dueDate || "9999-12-31"
          )
        );
      }

      if (sortBy === "Oldest") {
        return Number(a.id) - Number(b.id);
      }

      return Number(b.id) - Number(a.id);
    });

    return result;
  }, [tasks, filter, search, sortBy, today]);

  const addTask = (event) => {
    event.preventDefault();

    const name = taskName.trim();

    if (!name) {
      setToast({
        title: "Task name required",
        message: "Please enter a task name.",
      });
      return;
    }

    const newTask = {
      id: Date.now() + Math.random(),
      name,
      priority,
      dueDate,
      completed: false,
      xpAwarded: false,
      createdAt: new Date().toISOString(),
    };

    setTasks((previous) => [newTask, ...previous]);

    setTaskName("");
    setPriority("Medium");
    setDueDate("");

    setToast({
      title: "Task Created!",
      message: "Your new task is ready.",
    });
  };

  const toggleTask = (id) => {
    const selectedTask = tasks.find(
      (task) => task.id === id
    );

    if (!selectedTask) return;

    const completing = !selectedTask.completed;
    const shouldAwardXP =
      completing && !selectedTask.xpAwarded;

    if (shouldAwardXP) {
      try {
        addXP(20, "Task");
      } catch {
        setToast({
          title: "XP Update Failed",
          message: "Task status was not changed. Try again.",
        });
        return;
      }
    }

    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              completed: !task.completed,
              xpAwarded:
                task.xpAwarded || shouldAwardXP,
              completedAt: completing
                ? new Date().toISOString()
                : null,
            }
          : task
      )
    );

    setToast({
      title: completing
        ? "Task Completed!"
        : "Task Reopened",
      message: shouldAwardXP
        ? "Amazing work! +20 XP earned."
        : completing
        ? "Task marked as completed."
        : "Task moved back to active.",
    });
  };

  const deleteTask = (id) => {
    setTasks((previous) =>
      previous.filter((task) => task.id !== id)
    );

    if (editingId === id) {
      setEditingId(null);
    }

    setToast({
      title: "Task Deleted",
      message: "The task has been removed.",
    });
  };

  const startEditing = (task) => {
    setEditingId(task.id);
    setEditName(task.name);
    setEditPriority(task.priority);
    setEditDueDate(task.dueDate || "");
  };

  const saveEdit = (id) => {
    const name = editName.trim();

    if (!name) {
      setToast({
        title: "Invalid Task",
        message: "Task name cannot be empty.",
      });
      return;
    }

    setTasks((previous) =>
      previous.map((task) =>
        task.id === id
          ? {
              ...task,
              name,
              priority: editPriority,
              dueDate: editDueDate,
            }
          : task
      )
    );

    setEditingId(null);

    setToast({
      title: "Changes Saved",
      message: "Your task has been updated.",
    });
  };

  const clearCompleted = () => {
    if (completedCount === 0) return;

    if (
      !window.confirm(
        `Delete ${completedCount} completed task(s)?`
      )
    ) {
      return;
    }

    setTasks((previous) =>
      previous.filter((task) => !task.completed)
    );

    setEditingId(null);

    setToast({
      title: "Completed Tasks Cleared",
      message: `${completedCount} task(s) removed.`,
    });
  };

  return (
    <Layout>
      <div className="min-h-screen pb-12 text-white">

        {/* HEADER */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-bold tracking-widest uppercase">
              FocusFlow Workspace
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Task{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              Manager
            </span>{" "}
            ✅
          </h1>

          <p className="text-slate-400 mt-3">
            Organize priorities, complete your goals,
            and earn XP for every achievement.
          </p>
        </div>

        {/* HERO */}
        <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#21163d] via-slate-900 to-slate-950 p-6 sm:p-8 mb-7">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-violet-500/10 blur-3xl rounded-full pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-7">
            <div>
              <div className="flex items-center gap-2 text-violet-300 text-sm font-bold">
                <Sparkles size={17} />
                Your Productivity Mission
              </div>

              <h2 className="text-3xl font-black mt-4">
                Turn plans into progress.
              </h2>

              <p className="text-slate-400 mt-3 max-w-lg">
                Stay consistent, finish important work,
                and build momentum one task at a time.
              </p>

              <div className="flex items-center gap-2 mt-5 text-yellow-400 font-bold text-sm">
                <Zap size={18} />
                Earn +20 XP for every new task completion
              </div>
            </div>

            <div className="w-full lg:w-72 rounded-2xl bg-white/5 border border-white/10 p-5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-slate-300">
                  Task Progress
                </span>

                <span className="text-xl font-black text-cyan-400">
                  {completionPercentage}%
                </span>
              </div>

              <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-all duration-700"
                  style={{
                    width: `${completionPercentage}%`,
                  }}
                />
              </div>

              <p className="text-xs text-slate-400 mt-3">
                {completedCount} of {tasks.length} tasks completed
              </p>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={ListTodo}
            label="Total Tasks"
            value={tasks.length}
            color="text-violet-400"
          />

          <StatCard
            icon={Clock3}
            label="Active"
            value={activeCount}
            color="text-cyan-400"
          />

          <StatCard
            icon={CheckCircle2}
            label="Completed"
            value={completedCount}
            color="text-emerald-400"
          />

          <StatCard
            icon={AlertTriangle}
            label="Overdue"
            value={overdueCount}
            color="text-rose-400"
          />
        </div>

        {/* ADD TASK */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 mb-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-2xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
              <Plus size={23} />
            </div>

            <div>
              <h2 className="text-xl font-black">
                Create New Task
              </h2>
              <p className="text-slate-400 text-sm">
                Add a goal to your productivity list.
              </p>
            </div>
          </div>

          <form
            onSubmit={addTask}
            className="grid lg:grid-cols-12 gap-3"
          >
            <div className="lg:col-span-5">
              <label
                htmlFor="task-name"
                className="block text-xs text-slate-400 mb-2"
              >
                Task Name
              </label>

              <input
                id="task-name"
                type="text"
                maxLength={160}
                placeholder="What do you want to accomplish?"
                value={taskName}
                onChange={(e) =>
                  setTaskName(e.target.value)
                }
                className="w-full p-3.5 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-violet-500 transition-colors"
              />
            </div>

            <div className="lg:col-span-2">
              <label
                htmlFor="task-priority"
                className="block text-xs text-slate-400 mb-2"
              >
                Priority
              </label>

              <select
                id="task-priority"
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value)
                }
                className="w-full p-3.5 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-violet-500"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>

            <div className="lg:col-span-3">
              <label
                htmlFor="task-due"
                className="block text-xs text-slate-400 mb-2"
              >
                Due Date
              </label>

              <input
                id="task-due"
                type="date"
                value={dueDate}
                onChange={(e) =>
                  setDueDate(e.target.value)
                }
                className="w-full p-3.5 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-violet-500"
              />
            </div>

            <div className="lg:col-span-2 flex items-end">
              <button
                type="submit"
                className="w-full p-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-110 font-black flex items-center justify-center gap-2 transition-all"
              >
                <Plus size={19} />
                Add Task
              </button>
            </div>
          </form>
        </div>

        {/* TASK LIST HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 mb-5">
          <div>
            <h2 className="text-2xl font-black">
              Your Tasks
            </h2>

            <p className="text-slate-400 text-sm mt-1">
              {filteredTasks.length} task(s) displayed
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-40">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                aria-label="Search tasks"
                placeholder="Search tasks..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
                className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-violet-500 text-sm"
              />
            </div>

            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-xl px-3">
              <ArrowUpDown
                size={16}
                className="text-slate-400"
              />

              <select
                aria-label="Sort tasks"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value)
                }
                className="bg-transparent py-3 outline-none text-sm"
              >
                <option value="Newest">Newest</option>
                <option value="Oldest">Oldest</option>
                <option value="Priority">Priority</option>
                <option value="Due Date">Due Date</option>
              </select>
            </div>
          </div>
        </div>

        {/* FILTERS */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex flex-wrap gap-2">
            {["All", "Active", "Completed", "Overdue"].map(
              (item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setFilter(item)}
                  aria-pressed={filter === item}
                  className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all ${
                    filter === item
                      ? "bg-violet-600 text-white"
                      : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={clearCompleted}
              className="flex items-center gap-2 text-sm text-rose-400 hover:text-rose-300 font-bold"
            >
              <Trash2 size={16} />
              Clear Completed
            </button>
          )}
        </div>

        {/* TASK LIST */}
        <div className="space-y-4">
          {filteredTasks.map((task) => {
            const isOverdue =
              !task.completed &&
              task.dueDate &&
              task.dueDate < today;

            const isEditing = editingId === task.id;

            return (
              <div
                key={task.id}
                className={`rounded-2xl border p-5 sm:p-6 transition-all duration-300 ${
                  task.completed
                    ? "bg-emerald-500/5 border-emerald-500/20"
                    : "bg-slate-900/80 border-slate-800 hover:border-violet-500/40"
                }`}
              >
                {isEditing ? (
                  <div className="space-y-4">
                    <input
                      type="text"
                      maxLength={160}
                      aria-label="Edit task name"
                      value={editName}
                      onChange={(e) =>
                        setEditName(e.target.value)
                      }
                      className="w-full p-3 bg-slate-800 rounded-xl border border-slate-700 outline-none focus:border-violet-500"
                    />

                    <div className="grid sm:grid-cols-2 gap-3">
                      <select
                        aria-label="Edit task priority"
                        value={editPriority}
                        onChange={(e) =>
                          setEditPriority(e.target.value)
                        }
                        className="p-3 bg-slate-800 rounded-xl"
                      >
                        <option>High</option>
                        <option>Medium</option>
                        <option>Low</option>
                      </select>

                      <input
                        type="date"
                        aria-label="Edit task due date"
                        value={editDueDate}
                        onChange={(e) =>
                          setEditDueDate(e.target.value)
                        }
                        className="p-3 bg-slate-800 rounded-xl"
                      />
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          saveEdit(task.id)
                        }
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold"
                      >
                        <Save size={17} />
                        Save
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setEditingId(null)
                        }
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-700 hover:bg-slate-600"
                      >
                        <X size={17} />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                    <div className="flex items-start gap-4 min-w-0">
                      <button
                        type="button"
                        onClick={() =>
                          toggleTask(task.id)
                        }
                        aria-label={
                          task.completed
                            ? "Reopen task"
                            : "Complete task"
                        }
                        className={`mt-1 shrink-0 transition-transform hover:scale-110 ${
                          task.completed
                            ? "text-emerald-400"
                            : "text-slate-500 hover:text-violet-400"
                        }`}
                      >
                        {task.completed ? (
                          <CheckCircle2 size={27} />
                        ) : (
                          <Circle size={27} />
                        )}
                      </button>

                      <div className="min-w-0">
                        <h3
                          className={`text-lg font-bold break-words ${
                            task.completed
                              ? "line-through text-slate-500"
                              : "text-white"
                          }`}
                        >
                          {task.name}
                        </h3>

                        <div className="flex flex-wrap items-center gap-2 mt-3">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${
                              priorityStyles[task.priority]
                            }`}
                          >
                            <Flag size={12} />
                            {task.priority}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs ${
                              isOverdue
                                ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                                : "bg-slate-800 border-slate-700 text-slate-400"
                            }`}
                          >
                            <CalendarDays size={12} />
                            {isOverdue
                              ? "Overdue: "
                              : ""}
                            {formatDate(task.dueDate)}
                          </span>

                          {task.completed && (
                            <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold">
                              ✓ Completed
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          toggleTask(task.id)
                        }
                        className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                          task.completed
                            ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                            : "bg-emerald-600 text-white hover:bg-emerald-500"
                        }`}
                      >
                        {task.completed
                          ? "Reopen"
                          : "✓ Complete"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          startEditing(task)
                        }
                        aria-label={`Edit ${task.name}`}
                        className="p-2.5 rounded-xl bg-slate-800 text-blue-400 hover:bg-slate-700"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          deleteTask(task.id)
                        }
                        aria-label={`Delete ${task.name}`}
                        className="p-2.5 rounded-xl bg-slate-800 text-rose-400 hover:bg-rose-500/15"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* EMPTY STATE */}
        {filteredTasks.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/50 p-10 sm:p-16 text-center">
            <div className="w-20 h-20 mx-auto rounded-3xl bg-violet-500/10 flex items-center justify-center text-violet-400 mb-5">
              <Target size={38} />
            </div>

            <h3 className="text-2xl font-black">
              {tasks.length === 0
                ? "Your journey starts here!"
                : "No matching tasks"}
            </h3>

            <p className="text-slate-400 mt-3 max-w-md mx-auto">
              {tasks.length === 0
                ? "Create your first task and start turning your goals into achievements."
                : "Try changing your search or selected filter."}
            </p>
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-10 text-center">
          <p className="text-slate-500 text-sm">
            ✨ FocusFlow Pro • Plan smart. Stay focused.
            Get things done.
          </p>
        </div>

        {/* TOAST */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-4 left-4 sm:left-auto sm:w-80 z-50 rounded-2xl bg-slate-900 border border-violet-500/30 p-5 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h4 className="font-black text-violet-300">
                  {toast.title}
                </h4>

                <p className="text-slate-400 text-sm mt-1">
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setToast(null)}
                className="text-slate-400 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}) {
  return (
    <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 hover:border-violet-500/30 hover:-translate-y-1 transition-all duration-300">
      <div className={`mb-5 ${color}`}>
        <Icon size={27} />
      </div>

      <p className="text-slate-400 text-sm">
        {label}
      </p>

      <p className={`text-3xl font-black mt-2 ${color}`}>
        {value}
      </p>
    </div>
  );
}