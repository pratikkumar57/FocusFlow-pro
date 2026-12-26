import { useState } from "react";

import {
  CheckCircle2,
  Circle,
  Trash2,
  Pencil,
  Save,
  X,
  CalendarDays,
  Flag,
  Zap,
} from "lucide-react";

const priorityStyles = {
  High: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  Medium: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Low: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  if (!dateString) return "No deadline";

  const date = new Date(`${dateString}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "No deadline";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function TaskCard({
  task,
  onToggle,
  onDelete,
  onEdit,
}) {
  const [isEditing, setIsEditing] = useState(false);

  const [editName, setEditName] = useState(
    task?.name || ""
  );

  const [editPriority, setEditPriority] = useState(
    task?.priority || "Medium"
  );

  const [editDueDate, setEditDueDate] = useState(
    task?.dueDate || ""
  );

  if (!task) return null;

  const completed = Boolean(task.completed);

  const priority = priorityStyles[task.priority]
    ? task.priority
    : "Medium";

  const overdue =
    !completed &&
    task.dueDate &&
    task.dueDate < getToday();

  const startEditing = () => {
    setEditName(task.name || "");
    setEditPriority(priority);
    setEditDueDate(task.dueDate || "");
    setIsEditing(true);
  };

  const saveEdit = () => {
    const name = editName.trim();

    if (!name) return;

    onEdit?.(task.id, {
      name,
      priority: editPriority,
      dueDate: editDueDate,
    });

    setIsEditing(false);
  };

  return (
    <div
      className={`group rounded-3xl border p-5 sm:p-6 transition-all duration-300 hover:-translate-y-0.5 ${
        completed
          ? "bg-emerald-500/5 border-emerald-500/20"
          : "bg-slate-900/80 border-slate-800 hover:border-violet-500/40"
      }`}
    >
      {isEditing ? (
        <div className="space-y-4">
          <div>
            <label
              htmlFor={`task-name-${task.id}`}
              className="block text-sm text-slate-400 mb-2"
            >
              Task Name
            </label>

            <input
              id={`task-name-${task.id}`}
              type="text"
              maxLength={160}
              value={editName}
              onChange={(event) =>
                setEditName(event.target.value)
              }
              className="w-full p-3.5 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-violet-500"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor={`task-priority-${task.id}`}
                className="block text-sm text-slate-400 mb-2"
              >
                Priority
              </label>

              <select
                id={`task-priority-${task.id}`}
                value={editPriority}
                onChange={(event) =>
                  setEditPriority(event.target.value)
                }
                className="w-full p-3.5 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-violet-500"
              >
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
            </div>

            <div>
              <label
                htmlFor={`task-date-${task.id}`}
                className="block text-sm text-slate-400 mb-2"
              >
                Due Date
              </label>

              <input
                id={`task-date-${task.id}`}
                type="date"
                value={editDueDate}
                onChange={(event) =>
                  setEditDueDate(event.target.value)
                }
                className="w-full p-3.5 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-violet-500"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={saveEdit}
              disabled={!editName.trim()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 font-bold"
            >
              <Save size={17} />
              Save Changes
            </button>

            <button
              type="button"
              onClick={() => setIsEditing(false)}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700"
            >
              <X size={17} />
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">

          {/* TASK INFORMATION */}
          <div className="flex items-start gap-4 min-w-0">
            <button
              type="button"
              onClick={() => onToggle?.(task.id)}
              aria-label={
                completed
                  ? `Reopen ${task.name}`
                  : `Complete ${task.name}`
              }
              className={`mt-1 shrink-0 transition-transform hover:scale-110 ${
                completed
                  ? "text-emerald-400"
                  : "text-slate-500 hover:text-violet-400"
              }`}
            >
              {completed ? (
                <CheckCircle2 size={27} />
              ) : (
                <Circle size={27} />
              )}
            </button>

            <div className="min-w-0">
              <h3
                className={`text-lg font-black break-words ${
                  completed
                    ? "line-through text-slate-500"
                    : "text-white"
                }`}
              >
                {task.name}
              </h3>

              <div className="flex flex-wrap gap-2 mt-3">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold ${
                    priorityStyles[priority]
                  }`}
                >
                  <Flag size={12} />
                  {priority} Priority
                </span>

                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs ${
                    overdue
                      ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
                      : "bg-slate-800 border-slate-700 text-slate-400"
                  }`}
                >
                  <CalendarDays size={12} />
                  {overdue ? "Overdue: " : ""}
                  {formatDate(task.dueDate)}
                </span>

                {completed && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold">
                    <CheckCircle2 size={12} />
                    Completed
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
            <button
              type="button"
              onClick={() => onToggle?.(task.id)}
              className={`flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                completed
                  ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                  : "bg-emerald-600 text-white hover:bg-emerald-500"
              }`}
            >
              {completed ? (
                <>
                  <Circle size={16} />
                  Reopen
                </>
              ) : (
                <>
                  <Zap size={16} />
                  Complete +20 XP
                </>
              )}
            </button>

            <button
              type="button"
              onClick={startEditing}
              aria-label={`Edit ${task.name}`}
              className="p-2.5 rounded-xl bg-slate-800 text-blue-400 hover:bg-slate-700"
            >
              <Pencil size={18} />
            </button>

            <button
              type="button"
              onClick={() => onDelete?.(task.id)}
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
}