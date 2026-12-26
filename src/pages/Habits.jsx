import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { addXP } from "../utils/xp";

import {
  Flame,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Pencil,
  Save,
  X,
  CalendarDays,
  Trophy,
  Target,
  Zap,
  Sparkles,
  Search,
  TrendingUp,
  Activity,
} from "lucide-react";

const STORAGE_KEY = "focusflow_habits";

function getToday() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDateOffset(offset) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getYesterday(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day, 12);
  date.setDate(date.getDate() - 1);

  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");

  return `${y}-${m}-${d}`;
}

function normalizeHabit(habit) {
  const history = Array.isArray(habit.history)
    ? [...new Set(habit.history.filter(
        (date) =>
          typeof date === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(date)
      ))]
    : [];

  const lastCompleted =
    typeof habit.lastCompleted === "string"
      ? habit.lastCompleted
      : null;

  // Migrate old completed flag conservatively.
  // The original format did not store completion dates.
  const normalizedHistory = [...history];

  if (
    lastCompleted &&
    !normalizedHistory.includes(lastCompleted)
  ) {
    normalizedHistory.push(lastCompleted);
  }

  return {
    ...habit,
    name: String(habit.name || "Untitled Habit"),
    streak: Math.max(0, Number(habit.streak) || 0),
    bestStreak: Math.max(
      Number(habit.bestStreak) || 0,
      Number(habit.streak) || 0
    ),
    history: normalizedHistory,
    lastCompleted,
    completed: lastCompleted === getToday(),
  };
}

function readHabits() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return [
        {
          id: 1,
          name: "DSA Practice",
          streak: 0,
          bestStreak: 0,
          completed: false,
          lastCompleted: null,
          history: [],
        },
      ];
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(
        (habit) =>
          habit &&
          typeof habit === "object" &&
          habit.id !== undefined
      )
      .map(normalizeHabit);
  } catch {
    return [];
  }
}

function getCurrentStreak(habit, today) {
  if (!habit.lastCompleted) return 0;

  const yesterday = getYesterday(today);

  if (
    habit.lastCompleted === today ||
    habit.lastCompleted === yesterday
  ) {
    return habit.streak;
  }

  return 0;
}

export default function Habits() {
  const [habits, setHabits] = useState(readHabits);
  const [habitName, setHabitName] = useState("");
  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  const [today, setToday] = useState(getToday);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(habits)
      );
    } catch {
      setToast({
        title: "Storage Error",
        message: "Unable to save your habits.",
      });
    }
  }, [habits]);

  // Detect day changes even if the page stays open.
  useEffect(() => {
    const checkDate = () => {
      const current = getToday();

      setToday((previous) =>
        previous === current ? previous : current
      );
    };

    const interval = setInterval(checkDate, 30000);

    window.addEventListener("focus", checkDate);
    document.addEventListener(
      "visibilitychange",
      checkDate
    );

    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", checkDate);
      document.removeEventListener(
        "visibilitychange",
        checkDate
      );
    };
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timeout = setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => clearTimeout(timeout);
  }, [toast]);

  const completedToday = habits.filter(
    (habit) => habit.lastCompleted === today
  ).length;

  const activeHabits = habits.length - completedToday;

  const dailyProgress = habits.length
    ? Math.round(
        (completedToday / habits.length) * 100
      )
    : 0;

  const longestStreak = habits.length
    ? Math.max(
        ...habits.map(
          (habit) =>
            Math.max(
              habit.bestStreak,
              habit.streak
            )
        )
      )
    : 0;

  const filteredHabits = useMemo(() => {
    return habits.filter((habit) =>
      habit.name
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    );
  }, [habits, search]);

  const weekDates = useMemo(
    () =>
      Array.from({ length: 7 }, (_, index) =>
        getDateOffset(index - 6)
      ),
    [today]
  );

  const addHabit = (event) => {
    event.preventDefault();

    const name = habitName.trim();

    if (!name) {
      setToast({
        title: "Habit name required",
        message: "Please enter a habit name.",
      });
      return;
    }

    const newHabit = {
      id: Date.now() + Math.random(),
      name,
      streak: 0,
      bestStreak: 0,
      completed: false,
      lastCompleted: null,
      history: [],
    };

    setHabits((previous) => [
      newHabit,
      ...previous,
    ]);

    setHabitName("");

    setToast({
      title: "Habit Created!",
      message: "Your new daily habit is ready.",
    });
  };

  const completeHabit = (id) => {
    const selected = habits.find(
      (habit) => habit.id === id
    );

    if (!selected) return;

    const current = getToday();

    if (selected.lastCompleted === current) {
      setToast({
        title: "Already Completed",
        message: "Come back tomorrow to continue your streak.",
      });
      return;
    }

    const yesterday = getYesterday(current);

    const currentStreak =
      selected.lastCompleted === yesterday
        ? selected.streak
        : 0;

    const newStreak = currentStreak + 1;

    try {
      addXP(10, "Habit");
    } catch {
      setToast({
        title: "XP Update Failed",
        message: "Unable to complete this habit right now.",
      });
      return;
    }

    setHabits((previous) =>
      previous.map((habit) =>
        habit.id === id
          ? {
              ...habit,
              completed: true,
              lastCompleted: current,
              streak: newStreak,
              bestStreak: Math.max(
                habit.bestStreak || 0,
                newStreak
              ),
              history: [
                ...new Set([
                  ...(habit.history || []),
                  current,
                ]),
              ],
            }
          : habit
      )
    );

    setToday(current);

    setToast({
      title: "Habit Completed! 🎉",
      message: `+10 XP earned • ${newStreak} day streak 🔥`,
    });
  };

  const deleteHabit = (id) => {
    const selected = habits.find(
      (habit) => habit.id === id
    );

    if (!selected) return;

    if (
      !window.confirm(
        `Delete "${selected.name}"?`
      )
    ) {
      return;
    }

    setHabits((previous) =>
      previous.filter((habit) => habit.id !== id)
    );

    setToast({
      title: "Habit Deleted",
      message: "Habit removed successfully.",
    });
  };

  const startEditing = (habit) => {
    setEditingId(habit.id);
    setEditName(habit.name);
  };

  const saveEdit = (id) => {
    const name = editName.trim();

    if (!name) {
      setToast({
        title: "Invalid Name",
        message: "Habit name cannot be empty.",
      });
      return;
    }

    setHabits((previous) =>
      previous.map((habit) =>
        habit.id === id
          ? { ...habit, name }
          : habit
      )
    );

    setEditingId(null);

    setToast({
      title: "Habit Updated",
      message: "Changes saved successfully.",
    });
  };

  return (
    <Layout>
      <div className="min-h-screen pb-12 text-white">

        {/* HEADER */}
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-300 text-xs font-bold uppercase tracking-widest mb-4">
            <Sparkles size={14} />
            FocusFlow Habit System
          </span>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Habit{" "}
            <span className="bg-gradient-to-r from-orange-400 via-rose-400 to-purple-400 bg-clip-text text-transparent">
              Tracker
            </span>{" "}
            🔥
          </h1>

          <p className="text-slate-400 mt-3">
            Build consistency, maintain streaks,
            and become better every single day.
          </p>
        </div>

        {/* HERO */}
        <div className="relative overflow-hidden rounded-3xl border border-orange-500/20 bg-gradient-to-br from-[#321b22] via-slate-900 to-slate-950 p-6 sm:p-8 mb-7">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-orange-500/10 blur-3xl rounded-full pointer-events-none" />

          <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-7">
            <div>
              <div className="flex items-center gap-2 text-orange-300 text-sm font-bold">
                <Flame size={18} />
                Your Consistency Journey
              </div>

              <h2 className="text-3xl font-black mt-4">
                Small habits.
                <br />
                <span className="text-orange-400">
                  Extraordinary results.
                </span>
              </h2>

              <p className="text-slate-400 mt-4 max-w-lg">
                Every completed habit strengthens your
                discipline. Show up today and keep your
                streak alive.
              </p>

              <div className="flex items-center gap-2 mt-5 text-yellow-400 font-bold text-sm">
                <Zap size={18} />
                Earn +10 XP for every daily completion
              </div>
            </div>

            <div className="w-full lg:w-72 rounded-2xl bg-white/5 border border-white/10 p-5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm text-slate-300">
                  Today's Progress
                </span>

                <span className="text-xl font-black text-orange-400">
                  {dailyProgress}%
                </span>
              </div>

              <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 via-rose-500 to-purple-500 transition-all duration-700"
                  style={{ width: `${dailyProgress}%` }}
                />
              </div>

              <p className="text-xs text-slate-400 mt-3">
                {completedToday} of {habits.length} habits completed today
              </p>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={Target}
            label="Total Habits"
            value={habits.length}
            color="text-violet-400"
          />

          <StatCard
            icon={CheckCircle2}
            label="Done Today"
            value={completedToday}
            color="text-emerald-400"
          />

          <StatCard
            icon={Activity}
            label="Remaining"
            value={activeHabits}
            color="text-cyan-400"
          />

          <StatCard
            icon={Trophy}
            label="Best Streak"
            value={`${longestStreak} Days`}
            color="text-orange-400"
          />
        </div>

        {/* ADD HABIT */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 mb-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-2xl bg-orange-500/10 text-orange-400 flex items-center justify-center">
              <Plus size={23} />
            </div>

            <div>
              <h2 className="text-xl font-black">
                Create New Habit
              </h2>

              <p className="text-slate-400 text-sm">
                Start building a positive daily routine.
              </p>
            </div>
          </div>

          <form
            onSubmit={addHabit}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              maxLength={120}
              value={habitName}
              onChange={(e) =>
                setHabitName(e.target.value)
              }
              placeholder="Example: Practice DSA for 30 minutes"
              aria-label="New habit name"
              className="flex-1 min-w-0 p-3.5 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-orange-500"
            />

            <button
              type="submit"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 font-black hover:brightness-110 transition-all"
            >
              <Plus size={19} />
              Add Habit
            </button>
          </form>
        </div>

        {/* HABIT LIST HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black">
              Your Daily Habits
            </h2>

            <p className="text-slate-400 text-sm mt-1">
              {filteredHabits.length} habit(s) displayed
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              aria-label="Search habits"
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              placeholder="Search habits..."
              className="w-full bg-slate-900 border border-slate-800 rounded-xl py-3 pl-10 pr-4 outline-none focus:border-orange-500 text-sm"
            />
          </div>
        </div>

        {/* HABIT CARDS */}
        <div className="grid lg:grid-cols-2 gap-5">
          {filteredHabits.map((habit) => {
            const completed =
              habit.lastCompleted === today;

            const currentStreak = getCurrentStreak(
              habit,
              today
            );

            const isEditing = editingId === habit.id;

            return (
              <div
                key={habit.id}
                className={`rounded-3xl border p-5 sm:p-6 transition-all duration-300 ${
                  completed
                    ? "bg-emerald-500/5 border-emerald-500/20"
                    : "bg-slate-900/80 border-slate-800 hover:border-orange-500/30"
                }`}
              >
                {isEditing ? (
                  <div className="space-y-4">
                    <input
                      type="text"
                      maxLength={120}
                      value={editName}
                      onChange={(e) =>
                        setEditName(e.target.value)
                      }
                      aria-label="Edit habit name"
                      className="w-full p-3 bg-slate-800 rounded-xl border border-slate-700 outline-none focus:border-orange-500"
                    />

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          saveEdit(habit.id)
                        }
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 font-bold"
                      >
                        <Save size={17} />
                        Save
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setEditingId(null)
                        }
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-700"
                      >
                        <X size={17} />
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-12 h-12 shrink-0 rounded-2xl bg-orange-500/10 flex items-center justify-center text-2xl">
                          🔥
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-lg font-black break-words">
                            {habit.name}
                          </h3>

                          <p className="text-orange-400 text-sm font-bold mt-2">
                            🔥 {currentStreak} Day Streak
                          </p>
                        </div>
                      </div>

                      {completed ? (
                        <CheckCircle2
                          size={25}
                          className="text-emerald-400 shrink-0"
                        />
                      ) : (
                        <Circle
                          size={25}
                          className="text-slate-600 shrink-0"
                        />
                      )}
                    </div>

                    {/* SEVEN-DAY HISTORY */}
                    <div className="mt-6">
                      <div className="flex justify-between items-center gap-3 mb-3">
                        <span className="text-slate-400 text-xs font-bold">
                          Last 7 Days
                        </span>

                        <span className="text-slate-500 text-xs">
                          Daily Activity
                        </span>
                      </div>

                      <div className="grid grid-cols-7 gap-2">
                        {weekDates.map((date) => {
                          const done =
                            habit.history.includes(date);

                          const day = new Date(
                            `${date}T12:00:00`
                          ).toLocaleDateString("en-IN", {
                            weekday: "short",
                          });

                          return (
                            <div
                              key={date}
                              title={`${date}: ${
                                done
                                  ? "Completed"
                                  : "Not completed"
                              }`}
                              className="text-center"
                            >
                              <p className="text-[10px] sm:text-xs text-slate-500 mb-2">
                                {day}
                              </p>

                              <div
                                className={`h-9 sm:h-10 rounded-xl flex items-center justify-center text-sm ${
                                  done
                                    ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-400"
                                    : "bg-slate-800 border border-slate-700 text-slate-600"
                                }`}
                              >
                                {done ? "✓" : "·"}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* ACTIONS */}
                    <div className="flex flex-wrap gap-2 mt-6">
                      <button
                        type="button"
                        disabled={completed}
                        onClick={() =>
                          completeHabit(habit.id)
                        }
                        className={`flex-1 min-w-32 flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-bold transition-all ${
                          completed
                            ? "bg-emerald-500/15 text-emerald-400 cursor-default"
                            : "bg-gradient-to-r from-orange-500 to-rose-500 hover:brightness-110"
                        }`}
                      >
                        <CheckCircle2 size={18} />
                        {completed
                          ? "Completed Today"
                          : "Complete +10 XP"}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          startEditing(habit)
                        }
                        aria-label={`Edit ${habit.name}`}
                        className="p-3 rounded-xl bg-slate-800 text-blue-400 hover:bg-slate-700"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          deleteHabit(habit.id)
                        }
                        aria-label={`Delete ${habit.name}`}
                        className="p-3 rounded-xl bg-slate-800 text-rose-400 hover:bg-rose-500/15"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* EMPTY STATE */}
        {filteredHabits.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
            <div className="text-5xl mb-5">🌱</div>

            <h3 className="text-2xl font-black">
              {habits.length === 0
                ? "Start Your Habit Journey"
                : "No matching habits"}
            </h3>

            <p className="text-slate-400 mt-3">
              {habits.length === 0
                ? "Create your first habit and build consistency."
                : "Try searching for another habit."}
            </p>
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-10 text-center text-slate-500 text-sm">
          ✨ FocusFlow Pro • Build habits. Build discipline.
          Build your future.
        </div>

        {/* TOAST */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-4 left-4 sm:left-auto sm:w-80 z-50 rounded-2xl bg-slate-900 border border-orange-500/30 p-5 shadow-2xl"
          >
            <div className="flex justify-between gap-3">
              <div>
                <h4 className="font-black text-orange-300">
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
    <div className="rounded-3xl bg-slate-900/80 border border-slate-800 p-5 sm:p-6 hover:border-orange-500/30 hover:-translate-y-1 transition-all duration-300">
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