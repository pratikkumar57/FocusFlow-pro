import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { useXP } from "../context/XpContext";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const HISTORY_KEY = "focusflow_pomodoro_history";

const ACHIEVEMENT_REQUIREMENTS = [
  100, 500, 1000, 2000, 3500, 5000, 7500, 10000,
];

const COLORS = [
  "#8b5cf6",
  "#22c55e",
  "#f97316",
  "#06b6d4",
  "#ec4899",
];

function readJSON(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function readNumber(key) {
  try {
    const value = Number(localStorage.getItem(key));

    return Number.isFinite(value) && value >= 0
      ? value
      : 0;
  } catch {
    return 0;
  }
}

function readAnalyticsData() {
  const rawHistory = readJSON(HISTORY_KEY, []);
  const rawTasks = readJSON("focusflow_tasks", []);
  const rawHabits = readJSON("focusflow_habits", []);

  const history = Array.isArray(rawHistory)
    ? rawHistory.filter(
        (entry) =>
          entry &&
          entry.type === "focus" &&
          Number.isFinite(
            Number(entry.durationMinutes)
          ) &&
          Number(entry.durationMinutes) > 0 &&
          !Number.isNaN(
            new Date(entry.completedAt).getTime()
          )
      )
    : [];

  return {
    history,
    tasks: Array.isArray(rawTasks) ? rawTasks : [],
    habits: Array.isArray(rawHabits) ? rawHabits : [],
    sessions: readNumber("focusflow_sessions"),
    focusMinutes: Math.max(
      readNumber("focusflow_focusTime"),
      readNumber("focusflow_focus_minutes")
    ),
  };
}

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(
    2,
    "0"
  );
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getLastDays(count) {
  const dates = [];

  for (let index = count - 1; index >= 0; index--) {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - index);

    dates.push({
      date: localDateKey(date),
      label:
        count === 7
          ? date.toLocaleDateString("en-IN", {
              weekday: "short",
            })
          : date.toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            }),
      minutes: 0,
      sessions: 0,
      xp: 0,
    });
  }

  return dates;
}

function formatMinutes(totalMinutes) {
  const minutes = Math.max(
    0,
    Math.floor(Number(totalMinutes) || 0)
  );

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (hours === 0) return `${remaining}m`;

  return `${hours}h ${remaining}m`;
}

const tooltipStyle = {
  backgroundColor: "#0f172a",
  border: "1px solid #334155",
  borderRadius: "12px",
  color: "#ffffff",
};

export default function Analytics() {
  const {
    xp,
    level,
    levelTitle,
    xpHistory,
  } = useXP();

  const [data, setData] = useState(readAnalyticsData);
  const [period, setPeriod] = useState(7);

  useEffect(() => {
    const syncData = () => {
      setData(readAnalyticsData());
    };

    window.addEventListener("focus", syncData);
    window.addEventListener("storage", syncData);

    window.addEventListener(
      "focusflow:stats-updated",
      syncData
    );

    window.addEventListener(
      "focusflow:xp-updated",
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
        "focusflow:stats-updated",
        syncData
      );

      window.removeEventListener(
        "focusflow:xp-updated",
        syncData
      );

      document.removeEventListener(
        "visibilitychange",
        onVisibilityChange
      );
    };
  }, []);

  const chartData = useMemo(() => {
    const days = getLastDays(period);

    const dayMap = new Map(
      days.map((day) => [day.date, day])
    );

    data.history.forEach((session) => {
      const date = new Date(session.completedAt);
      const key = localDateKey(date);
      const day = dayMap.get(key);

      if (day) {
        day.minutes += Number(session.durationMinutes);
        day.sessions += 1;
      }
    });

    (Array.isArray(xpHistory) ? xpHistory : []).forEach(
      (transaction) => {
        const date = new Date(transaction.timestamp);

        if (Number.isNaN(date.getTime())) return;

        const key = localDateKey(date);
        const day = dayMap.get(key);

        if (day) {
          day.xp += Number(transaction.amount) || 0;
        }
      }
    );

    return days;
  }, [data.history, xpHistory, period]);

  const periodMinutes = chartData.reduce(
    (sum, day) => sum + day.minutes,
    0
  );

  const periodSessions = chartData.reduce(
    (sum, day) => sum + day.sessions,
    0
  );

  const periodXP = chartData.reduce(
    (sum, day) => sum + day.xp,
    0
  );

  const completedTasks = data.tasks.filter(
    (task) =>
      task.completed === true ||
      task.done === true ||
      task.status === "completed"
  ).length;

  const activeTasks =
    data.tasks.length - completedTasks;

  const today = localDateKey(new Date());

  const completedHabits = data.habits.filter(
    (habit) => habit.lastCompleted === today
  ).length;

  const unlockedAchievements =
    ACHIEVEMENT_REQUIREMENTS.filter(
      (requirement) => xp >= requirement
    ).length;

  const sourceData = useMemo(() => {
    const totals = {};

    (Array.isArray(xpHistory) ? xpHistory : []).forEach(
      (transaction) => {
        const date = new Date(transaction.timestamp);

        if (Number.isNaN(date.getTime())) return;

        const dateKey = localDateKey(date);

        const days = getLastDays(period).map(
          (day) => day.date
        );

        if (!days.includes(dateKey)) return;

        const source = String(
          transaction.source || "Activity"
        );

        totals[source] =
          (totals[source] || 0) +
          (Number(transaction.amount) || 0);
      }
    );

    return Object.entries(totals)
      .map(([name, value]) => ({
        name,
        value,
      }))
      .filter((item) => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [xpHistory, period]);

  const recentTransactions = useMemo(() => {
    return [...(Array.isArray(xpHistory) ? xpHistory : [])]
      .filter(
        (transaction) =>
          !Number.isNaN(
            new Date(transaction.timestamp).getTime()
          )
      )
      .sort(
        (a, b) =>
          new Date(b.timestamp) -
          new Date(a.timestamp)
      )
      .slice(0, 6);
  }, [xpHistory]);

  const averageMinutes = periodMinutes / period;

  const bestDay = chartData.reduce(
    (best, day) =>
      day.minutes > best.minutes ? day : best,
    chartData[0]
  );

  return (
    <Layout>
      <div className="min-h-screen pb-12 text-white">

        {/* HEADER */}
        <div className="mb-8">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-widest mb-4">
            FocusFlow Intelligence
          </span>

          <h1 className="text-3xl sm:text-5xl font-black">
            Analytics{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              Dashboard 📈
            </span>
          </h1>

          <p className="text-slate-400 mt-3">
            Track real focus sessions, XP earnings and
            productivity progress.
          </p>
        </div>

        {/* HERO */}
        <div className="rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#21163d] via-slate-900 to-slate-950 p-6 sm:p-8 mb-7">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div>
              <p className="text-violet-300 text-sm font-bold uppercase tracking-widest">
                Your Productivity Overview
              </p>

              <h2 className="text-3xl font-black mt-3">
                Your progress,{" "}
                <span className="text-cyan-400">
                  backed by real activity.
                </span>
              </h2>

              <p className="text-slate-400 mt-3">
                Every completed task, habit and focus
                session moves you forward.
              </p>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 min-w-48">
              <p className="text-slate-400 text-sm">
                Current Experience
              </p>

              <p className="text-4xl font-black text-yellow-400 mt-2">
                ⚡ {Number(xp).toLocaleString("en-IN")}
              </p>

              <p className="text-violet-300 text-sm mt-2">
                Level {level} • {levelTitle}
              </p>
            </div>
          </div>
        </div>

        {/* TOTAL STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon="⏱️"
            title="Total Focus Time"
            value={formatMinutes(data.focusMinutes)}
            subtitle="All saved sessions"
            color="text-violet-400"
          />

          <StatCard
            icon="🍅"
            title="Sessions Completed"
            value={data.sessions}
            subtitle="All saved sessions"
            color="text-cyan-400"
          />

          <StatCard
            icon="✅"
            title="Tasks Completed"
            value={`${completedTasks}/${data.tasks.length}`}
            subtitle="Current task list"
            color="text-emerald-400"
          />

          <StatCard
            icon="🏆"
            title="Achievements"
            value={`${unlockedAchievements}/8`}
            subtitle="Unlocked milestones"
            color="text-yellow-400"
          />
        </div>

        {/* DATE FILTER */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-2xl font-black">
              Activity Analytics
            </h2>

            <p className="text-slate-400 text-sm mt-1">
              Based on recorded activity timestamps.
            </p>
          </div>

          <div className="flex gap-2">
            {[7, 30].map((days) => (
              <button
                type="button"
                key={days}
                onClick={() => setPeriod(days)}
                aria-pressed={period === days}
                className={`px-4 py-2.5 rounded-xl text-sm font-bold ${
                  period === days
                    ? "bg-violet-600 text-white"
                    : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                }`}
              >
                Last {days} Days
              </button>
            ))}
          </div>
        </div>

        {/* MAIN CHARTS */}
        <div className="grid lg:grid-cols-2 gap-6">

          {/* FOCUS CHART */}
          <ChartCard
            title="Daily Focus Minutes"
            subtitle="Actual completed Pomodoro sessions"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -20,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    stroke="#334155"
                    strokeDasharray="3 3"
                    vertical={false}
                    opacity={0.3}
                  />

                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    interval={period === 30 ? 4 : 0}
                  />

                  <YAxis
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [
                      `${value} minutes`,
                      "Focus Time",
                    ]}
                  />

                  <Bar
                    dataKey="minutes"
                    fill="#8b5cf6"
                    radius={[7, 7, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {periodSessions === 0 && (
              <p className="text-center text-slate-500 text-sm mt-3">
                No dated focus sessions in this period.
              </p>
            )}
          </ChartCard>

          {/* XP GROWTH CHART */}
          <ChartCard
            title="Daily XP Earnings"
            subtitle="Actual XP earned from recorded transactions"
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={chartData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -20,
                    bottom: 0,
                  }}
                >
                  <defs>
                    <linearGradient
                      id="xpHistoryGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop
                        offset="0%"
                        stopColor="#22c55e"
                        stopOpacity={0.4}
                      />

                      <stop
                        offset="95%"
                        stopColor="#22c55e"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    stroke="#334155"
                    strokeDasharray="3 3"
                    vertical={false}
                    opacity={0.3}
                  />

                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    interval={period === 30 ? 4 : 0}
                  />

                  <YAxis
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />

                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(value) => [
                      `${value} XP`,
                      "XP Earned",
                    ]}
                  />

                  <Area
                    type="monotone"
                    dataKey="xp"
                    stroke="#22c55e"
                    strokeWidth={3}
                    fill="url(#xpHistoryGradient)"
                    activeDot={{ r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {periodXP === 0 && (
              <p className="text-center text-slate-500 text-sm mt-3">
                No XP transactions recorded in this period.
              </p>
            )}
          </ChartCard>
        </div>

        {/* PERIOD STATS */}
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon="📅"
            title="Period Focus"
            value={formatMinutes(periodMinutes)}
            subtitle={`Last ${period} days`}
            color="text-violet-400"
          />

          <StatCard
            icon="🍅"
            title="Period Sessions"
            value={periodSessions}
            subtitle="Dated focus sessions"
            color="text-cyan-400"
          />

          <StatCard
            icon="⚡"
            title="XP Earned"
            value={periodXP}
            subtitle={`Last ${period} days`}
            color="text-yellow-400"
          />

          <StatCard
            icon="📊"
            title="Daily Focus Average"
            value={`${averageMinutes.toFixed(1)}m`}
            subtitle={`Average over ${period} days`}
            color="text-emerald-400"
          />
        </div>

        {/* SOURCE BREAKDOWN */}
        <div className="grid lg:grid-cols-2 gap-6 mt-8">

          <ChartCard
            title="XP Source Breakdown"
            subtitle={`XP earned by activity over ${period} days`}
          >
            {sourceData.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-slate-500 text-center">
                Complete activities to see XP sources.
              </div>
            ) : (
              <>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={sourceData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={4}
                        stroke="none"
                      >
                        {sourceData.map((entry, index) => (
                          <Cell
                            key={entry.name}
                            fill={COLORS[index % COLORS.length]}
                          />
                        ))}
                      </Pie>

                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  {sourceData.map((item, index) => (
                    <div
                      key={item.name}
                      className="flex items-center gap-2 text-xs"
                    >
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{
                          backgroundColor:
                            COLORS[index % COLORS.length],
                        }}
                      />

                      <span className="text-slate-300">
                        {item.name}: {item.value} XP
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </ChartCard>

          {/* ACTIVITY TIMELINE */}
          <ChartCard
            title="Recent XP Activity"
            subtitle="Your latest recorded XP transactions"
          >
            {recentTransactions.length === 0 ? (
              <div className="h-64 flex items-center justify-center text-slate-500 text-center">
                No XP activity recorded yet.
              </div>
            ) : (
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {recentTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex items-center justify-between gap-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 p-4"
                  >
                    <div>
                      <p className="font-bold">
                        ⚡ {transaction.source || "Activity"}
                      </p>

                      <p className="text-slate-400 text-xs mt-2">
                        {new Date(
                          transaction.timestamp
                        ).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <p className="font-black text-emerald-400">
                      +{transaction.amount} XP
                    </p>
                  </div>
                ))}
              </div>
            )}
          </ChartCard>
        </div>

        {/* ADDITIONAL INSIGHTS */}
        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          <MiniCard
            label="Completed Tasks"
            value={completedTasks}
          />

          <MiniCard
            label="Active Tasks"
            value={activeTasks}
          />

          <MiniCard
            label="Habits Done Today"
            value={completedHabits}
          />
        </div>

        {/* FOOTER */}
        <p className="text-center text-slate-500 text-sm mt-10">
          ✨ FocusFlow Analytics • Real progress, meaningful insights.
        </p>
      </div>
    </Layout>
  );
}

function StatCard({
  icon,
  title,
  value,
  subtitle,
  color,
}) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 hover:border-violet-500/30 transition-colors">
      <div className="text-2xl mb-4">{icon}</div>

      <p className="text-slate-400 text-sm">
        {title}
      </p>

      <p className={`text-2xl sm:text-3xl font-black mt-2 ${color}`}>
        {value}
      </p>

      <p className="text-slate-500 text-xs mt-3">
        {subtitle}
      </p>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6">
      <h3 className="text-xl font-black">
        {title}
      </h3>

      <p className="text-slate-400 text-sm mt-2 mb-6">
        {subtitle}
      </p>

      {children}
    </div>
  );
}

function MiniCard({ label, value }) {
  return (
    <div className="rounded-2xl bg-slate-800/60 border border-slate-700/50 p-5">
      <p className="text-slate-400 text-sm">
        {label}
      </p>

      <p className="text-3xl font-black mt-3">
        {value}
      </p>
    </div>
  );
}