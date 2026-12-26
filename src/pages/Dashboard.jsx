import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { useXP } from "../context/XpContext";

import {
  Clock3,
  CheckCircle2,
  Flame,
  Trophy,
  Target,
  ArrowUpRight,
  Zap,
  CalendarDays,
  Timer,
  ListTodo,
  BarChart3,
  Award,
  Sparkles,
  TrendingUp,
  ChevronRight,
  Activity,
  Star,
} from "lucide-react";

const ACHIEVEMENT_REQUIREMENTS = [
  100, 500, 1000, 2000, 3500, 5000, 7500, 10000,
];

const formatNumber = (number) =>
  Number(number || 0).toLocaleString("en-IN");

function safeJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function safeNumber(key) {
  try {
    const value = Number(localStorage.getItem(key));

    return Number.isFinite(value) && value >= 0
      ? value
      : 0;
  } catch {
    return 0;
  }
}

function readDashboardData() {
  const settings = safeJSON("focusflow_settings", {});
  const rawTasks = safeJSON("focusflow_tasks", []);

  const tasks = Array.isArray(rawTasks) ? rawTasks : [];

  const completedTasks = tasks.filter(
    (task) =>
      task.completed === true ||
      task.done === true ||
      task.status === "completed"
  ).length;

  return {
    name:
      typeof settings?.name === "string" &&
      settings.name.trim()
        ? settings.name.trim()
        : "Pratik",

    tasks,
    completedTasks,
    sessions: safeNumber("focusflow_sessions"),

    focusMinutes: Math.max(
      safeNumber("focusflow_focus_minutes"),
      safeNumber("focusflow_focusTime")
    ),

    streak: safeNumber("focusflow_streak"),
  };
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) return "Good Morning";
  if (hour < 17) return "Good Afternoon";
  return "Good Evening";
}

function formatFocusTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const remaining = Math.floor(minutes % 60);

  if (hours === 0) return `${remaining}m`;

  return `${hours}h ${remaining}m`;
}

export default function Dashboard() {
  const {
    xp,
    level,
    levelProgress,
    levelTitle,
    nextLevelXP,
  } = useXP();

  const [data, setData] = useState(readDashboardData);

  useEffect(() => {
    const syncData = () => {
      setData(readDashboardData());
    };

    window.addEventListener("focus", syncData);
    window.addEventListener("storage", syncData);

    window.addEventListener(
      "focusflow:xp-updated",
      syncData
    );

    window.addEventListener(
      "focusflow:stats-updated",
      syncData
    );

    window.addEventListener(
      "focusflow:settings-updated",
      syncData
    );

    const onVisibilityChange = () => {
      if (!document.hidden) syncData();
    };

    document.addEventListener(
      "visibilitychange",
      onVisibilityChange
    );

    return () => {
      window.removeEventListener("focus", syncData);
      window.removeEventListener("storage", syncData);

      window.removeEventListener(
        "focusflow:xp-updated",
        syncData
      );

      window.removeEventListener(
        "focusflow:stats-updated",
        syncData
      );

      window.removeEventListener(
        "focusflow:settings-updated",
        syncData
      );

      document.removeEventListener(
        "visibilitychange",
        onVisibilityChange
      );
    };
  }, []);

  const totalTasks = data.tasks.length;

  const taskProgress =
    totalTasks > 0
      ? Math.round(
          (data.completedTasks / totalTasks) * 100
        )
      : 0;

  const unlockedAchievements =
    ACHIEVEMENT_REQUIREMENTS.filter(
      (requirement) => xp >= requirement
    ).length;

  const nextAchievement =
    ACHIEVEMENT_REQUIREMENTS.find(
      (requirement) => xp < requirement
    );

  const achievementProgress = Math.round(
    (unlockedAchievements /
      ACHIEVEMENT_REQUIREMENTS.length) *
      100
  );

  const safeLevelProgress = Math.min(
    100,
    Math.max(0, Number(levelProgress) || 0)
  );

  const weeklyGoal = 10 * 60;

  // Uses total saved focus minutes until weekly logs exist.
  const weeklyProgress = Math.min(
    100,
    Math.round(
      (data.focusMinutes / weeklyGoal) * 100
    )
  );

  const today = useMemo(
    () =>
      new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
    []
  );

  const stats = [
    {
      title: "Focus Time",
      value: formatFocusTime(data.focusMinutes),
      subtitle: "Saved total focus time",
      icon: Clock3,
      color: "text-violet-400",
      gradient:
        "from-violet-500/20 via-purple-500/5 to-transparent",
      border: "hover:border-violet-500/50",
    },
    {
      title: "Tasks Completed",
      value: `${data.completedTasks}/${totalTasks}`,
      subtitle: `${taskProgress}% completion rate`,
      icon: CheckCircle2,
      color: "text-emerald-400",
      gradient:
        "from-emerald-500/20 via-green-500/5 to-transparent",
      border: "hover:border-emerald-500/50",
    },
    {
      title: "Current Streak",
      value: `${data.streak} Days`,
      subtitle: "Saved streak value",
      icon: Flame,
      color: "text-orange-400",
      gradient:
        "from-orange-500/20 via-red-500/5 to-transparent",
      border: "hover:border-orange-500/50",
    },
    {
      title: "Total XP",
      value: formatNumber(xp),
      subtitle: "Experience earned",
      icon: Zap,
      color: "text-yellow-400",
      gradient:
        "from-yellow-500/20 via-amber-500/5 to-transparent",
      border: "hover:border-yellow-500/50",
    },
  ];

  return (
    <Layout>
      <div className="min-h-screen text-white pb-12">

        {/* WELCOME HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-widest">
                FocusFlow Pro
              </span>

              <span className="text-xs text-slate-400">
                Personal Productivity Space
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              {getGreeting()},{" "}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
                {data.name}
              </span>{" "}
              👋
            </h1>

            <p className="text-slate-400 mt-3">
              Stay focused, build consistency, and make
              today count.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-900/80 border border-slate-800 rounded-2xl px-5 py-4">
            <CalendarDays
              size={22}
              className="text-violet-400"
            />

            <div>
              <p className="text-xs text-slate-500">
                Today's Date
              </p>

              <p className="text-sm font-semibold">
                {today}
              </p>
            </div>
          </div>
        </div>

        {/* HERO */}
        <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#251643] via-[#17142d] to-slate-950 p-6 sm:p-8 mb-8 shadow-2xl">
          <div className="absolute -top-24 -right-20 w-80 h-80 bg-violet-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center gap-2 text-violet-300 text-sm font-bold uppercase tracking-widest">
                <Sparkles size={17} />
                Your Productivity Journey
              </div>

              <h2 className="text-3xl sm:text-4xl font-black mt-4 leading-tight">
                Make progress.
                <br />

                <span className="text-cyan-400">
                  Unlock your potential.
                </span>
              </h2>

              <p className="text-slate-400 mt-4 max-w-md">
                Your goals are built one focused session
                at a time. Keep moving forward and
                celebrate every milestone.
              </p>

              <div className="flex flex-wrap gap-3 mt-7">
                <Link
                  to="/tasks"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 font-bold transition-all hover:-translate-y-0.5"
                >
                  <ListTodo size={18} />
                  Manage Tasks
                  <ArrowUpRight size={17} />
                </Link>

                <Link
                  to="/pomodoro"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white/10 border border-white/10 hover:bg-white/15 font-bold transition-all"
                >
                  <Timer size={18} />
                  Start Focus
                </Link>
              </div>
            </div>

            {/* LEVEL PANEL */}
            <div className="rounded-3xl bg-white/5 border border-white/10 p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-slate-400 text-sm">
                    Current Level
                  </p>

                  <h3 className="text-4xl font-black mt-2">
                    Level{" "}
                    <span className="text-yellow-400">
                      {level}
                    </span>
                  </h3>

                  <p className="text-violet-300 font-bold mt-2">
                    {levelTitle}
                  </p>
                </div>

                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
                  <Trophy
                    size={32}
                    className="text-slate-950"
                  />
                </div>
              </div>

              <div className="mt-7">
                <div className="flex justify-between text-sm mb-3">
                  <span className="text-slate-300">
                    Level Progress
                  </span>

                  <span className="text-yellow-400 font-bold">
                    {Math.round(safeLevelProgress)}%
                  </span>
                </div>

                <ProgressBar
                  value={safeLevelProgress}
                  gradient="from-yellow-400 via-orange-400 to-pink-500"
                />

                <p className="text-slate-400 text-xs mt-3">
                  {formatNumber(xp)} /{" "}
                  {formatNumber(nextLevelXP)} XP
                  toward the next level
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 mt-6">
                <div className="rounded-2xl bg-slate-950/40 p-4 border border-white/5">
                  <p className="text-slate-400 text-xs">
                    Sessions
                  </p>

                  <p className="text-2xl font-black text-cyan-400 mt-2">
                    {formatNumber(data.sessions)}
                  </p>
                </div>

                <div className="rounded-2xl bg-slate-950/40 p-4 border border-white/5">
                  <p className="text-slate-400 text-xs">
                    Badges
                  </p>

                  <p className="text-2xl font-black text-emerald-400 mt-2">
                    {unlockedAchievements}/8
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* STAT CARDS */}
        <div className="mb-8">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-2xl font-black">
                Productivity Overview
              </h2>

              <p className="text-slate-400 text-sm mt-1">
                Your saved productivity statistics.
              </p>
            </div>

            <Activity
              size={23}
              className="text-violet-400"
            />
          </div>

          <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {stats.map((stat) => (
              <StatCard
                key={stat.title}
                {...stat}
              />
            ))}
          </div>
        </div>

        {/* PROGRESS PANELS */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">

          <Panel
            title="Task Completion"
            subtitle="Your saved task progress"
            icon={<CheckCircle2 size={22} />}
          >
            <div className="flex items-center justify-between gap-4 mt-6">
              <div>
                <p className="text-slate-400 text-sm">
                  Completed Tasks
                </p>

                <h3 className="text-4xl font-black mt-2 text-emerald-400">
                  {data.completedTasks}
                  <span className="text-lg text-slate-500">
                    /{totalTasks}
                  </span>
                </h3>
              </div>

              <div className="text-4xl">✅</div>
            </div>

            <div className="mt-6">
              <div className="flex justify-between text-sm mb-3">
                <span className="text-slate-400">
                  Overall Progress
                </span>

                <span className="font-bold text-emerald-400">
                  {taskProgress}%
                </span>
              </div>

              <ProgressBar
                value={taskProgress}
                gradient="from-emerald-500 to-teal-400"
              />
            </div>

            <Link
              to="/tasks"
              className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 font-bold text-sm mt-6"
            >
              View All Tasks
              <ChevronRight size={17} />
            </Link>
          </Panel>

          <Panel
            title="Achievement Progress"
            subtitle="Your XP milestones"
            icon={<Award size={22} />}
          >
            <div className="flex items-center justify-between gap-4 mt-6">
              <div>
                <p className="text-slate-400 text-sm">
                  Badges Unlocked
                </p>

                <h3 className="text-4xl font-black mt-2 text-yellow-400">
                  {unlockedAchievements}
                  <span className="text-lg text-slate-500">
                    /8
                  </span>
                </h3>
              </div>

              <div className="text-4xl">🏆</div>
            </div>

            <div className="mt-6">
              <div className="flex justify-between text-sm mb-3">
                <span className="text-slate-400">
                  Collection Progress
                </span>

                <span className="font-bold text-yellow-400">
                  {achievementProgress}%
                </span>
              </div>

              <ProgressBar
                value={achievementProgress}
                gradient="from-yellow-400 to-orange-500"
              />
            </div>

            <p className="text-slate-400 text-xs mt-4">
              {nextAchievement
                ? `${formatNumber(
                    Math.max(0, nextAchievement - xp)
                  )} XP until your next milestone`
                : "All XP milestones unlocked!"}
            </p>

            <Link
              to="/achievements"
              className="inline-flex items-center gap-2 text-violet-400 hover:text-violet-300 font-bold text-sm mt-5"
            >
              View Achievements
              <ChevronRight size={17} />
            </Link>
          </Panel>
        </div>

        {/* FOCUS GOAL */}
        <div className="rounded-3xl border border-slate-800 bg-gradient-to-br from-slate-900 to-[#17142d] p-6 sm:p-8 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-violet-500/15 flex items-center justify-center text-violet-400">
                <Target size={27} />
              </div>

              <div>
                <h2 className="text-2xl font-black">
                  Focus Goal
                </h2>

                <p className="text-slate-400 text-sm mt-1">
                  10-hour target • Total saved time
                </p>
              </div>
            </div>

            <span className="text-3xl font-black text-violet-400">
              {weeklyProgress}%
            </span>
          </div>

          <div className="mt-7">
            <ProgressBar
              value={weeklyProgress}
              gradient="from-violet-500 via-fuchsia-500 to-cyan-400"
            />

            <div className="flex flex-wrap justify-between gap-3 mt-4 text-sm">
              <span className="text-slate-400">
                {formatFocusTime(data.focusMinutes)} saved
              </span>

              <span className="text-slate-400">
                Target: 10h
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-500 mt-4">
            Weekly tracking will be available when
            dated focus sessions are recorded.
          </p>
        </div>

        {/* QUICK ACTIONS */}
        <div className="mb-8">
          <h2 className="text-2xl font-black mb-5">
            Quick Actions ⚡
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <QuickAction
              to="/tasks"
              icon={ListTodo}
              title="Manage Tasks"
              description="Organize your priorities"
              color="text-violet-400"
            />

            <QuickAction
              to="/pomodoro"
              icon={Timer}
              title="Focus Session"
              description="Start a Pomodoro timer"
              color="text-orange-400"
            />

            <QuickAction
              to="/analytics"
              icon={BarChart3}
              title="View Analytics"
              description="Explore your progress"
              color="text-cyan-400"
            />

            <QuickAction
              to="/achievements"
              icon={Trophy}
              title="Achievements"
              description="Claim your rewards"
              color="text-yellow-400"
            />
          </div>
        </div>

        {/* MOTIVATION */}
        <div className="rounded-3xl border border-violet-500/20 bg-violet-500/10 p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-14 h-14 rounded-2xl bg-violet-500/20 flex items-center justify-center">
            <Star
              size={28}
              className="text-yellow-400"
            />
          </div>

          <div className="flex-1">
            <h3 className="text-lg font-black">
              Keep Your Momentum Going!
            </h3>

            <p className="text-slate-400 text-sm mt-2">
              Small consistent actions create remarkable
              results. Focus on progress, not perfection.
            </p>
          </div>

          <TrendingUp
            size={28}
            className="text-emerald-400"
          />
        </div>

        <p className="text-center text-slate-500 text-sm mt-10">
          ✨ FocusFlow Pro • Focus. Grow. Achieve.
        </p>
      </div>
    </Layout>
  );
}

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  gradient,
  border,
}) {
  return (
    <div
      className={`group rounded-3xl border border-slate-800 bg-gradient-to-br ${gradient} p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${border}`}
    >
      <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center">
        <Icon size={24} className={color} />
      </div>

      <p className="text-slate-400 text-sm mt-6">
        {title}
      </p>

      <h3 className={`text-3xl font-black mt-2 ${color}`}>
        {value}
      </h3>

      <p className="text-slate-500 text-xs mt-3">
        {subtitle}
      </p>
    </div>
  );
}

function Panel({ title, subtitle, icon, children }) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 hover:border-violet-500/30 transition-colors">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-2xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
          {icon}
        </div>

        <div>
          <h3 className="text-xl font-black">
            {title}
          </h3>

          <p className="text-slate-400 text-sm mt-1">
            {subtitle}
          </p>
        </div>
      </div>

      {children}
    </div>
  );
}

function ProgressBar({ value, gradient }) {
  const progress = Math.min(
    100,
    Math.max(0, Number(value) || 0)
  );

  return (
    <div
      className="w-full h-3 rounded-full bg-slate-800 overflow-hidden"
      role="progressbar"
      aria-valuenow={Math.round(progress)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={`h-full rounded-full bg-gradient-to-r ${gradient} transition-all duration-700`}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

function QuickAction({
  to,
  icon: Icon,
  title,
  description,
  color,
}) {
  return (
    <Link
      to={to}
      className="group rounded-2xl bg-slate-900/80 border border-slate-800 p-5 hover:border-violet-500/40 hover:-translate-y-1 transition-all duration-300"
    >
      <div className="flex justify-between items-start">
        <Icon size={25} className={color} />

        <ArrowUpRight
          size={18}
          className="text-slate-500 group-hover:text-white transition-colors"
        />
      </div>

      <h3 className="font-bold mt-5">
        {title}
      </h3>

      <p className="text-slate-400 text-xs mt-2">
        {description}
      </p>
    </Link>
  );
}