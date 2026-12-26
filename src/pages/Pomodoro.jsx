import { useEffect, useRef, useState } from "react";
import Layout from "../components/Layout";
import { addXP } from "../utils/xp";

import {
  Play,
  Pause,
  RotateCcw,
  Timer,
  Coffee,
  Brain,
  Clock3,
  Trophy,
  Sparkles,
  CheckCircle2,
  Settings2,
  Target,
  History,
} from "lucide-react";

const TIMER_KEY = "focusflow_pomodoro_timer";
const SESSIONS_KEY = "focusflow_sessions";
const FOCUS_KEY = "focusflow_focusTime";
const DASHBOARD_FOCUS_KEY = "focusflow_focus_minutes";
const HISTORY_KEY = "focusflow_pomodoro_history";

const MODES = {
  focus: {
    label: "Focus Session",
    minutes: 25,
    icon: Brain,
  },
  short: {
    label: "Short Break",
    minutes: 5,
    icon: Coffee,
  },
  long: {
    label: "Long Break",
    minutes: 15,
    icon: Timer,
  },
};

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

function readHistory() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function getDefaultTimer() {
  return {
    mode: "focus",
    duration: 25 * 60,
    remaining: 25 * 60,
    running: false,
    endTime: null,
    sessionId: null,
  };
}

function readTimer() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(TIMER_KEY) || "null"
    );

    if (!saved || typeof saved !== "object") {
      return getDefaultTimer();
    }

    const duration = Math.max(
      60,
      Math.min(
        180 * 60,
        Number(saved.duration) || 1500
      )
    );

    const remaining = Math.max(
      0,
      Math.min(
        duration,
        Number(saved.remaining) || duration
      )
    );

    const running =
      saved.running === true &&
      Number.isFinite(Number(saved.endTime)) &&
      Number(saved.endTime) > 0;

    return {
      mode: MODES[saved.mode] ? saved.mode : "focus",
      duration,
      remaining,
      running,
      endTime: running
        ? Number(saved.endTime)
        : null,
      sessionId:
        typeof saved.sessionId === "string"
          ? saved.sessionId
          : null,
    };
  } catch {
    return getDefaultTimer();
  }
}

function formatTime(seconds) {
  const safe = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(safe / 60);
  const remaining = safe % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remaining
  ).padStart(2, "0")}`;
}

function formatFocusTime(minutes) {
  const hours = Math.floor(minutes / 60);
  const remaining = Math.floor(minutes % 60);

  if (hours === 0) return `${remaining} min`;

  return `${hours}h ${remaining}m`;
}

function formatHistoryDate(dateString) {
  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return "Unknown date";
  }

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function Pomodoro() {
  const [timer, setTimer] = useState(readTimer);
  const [customMinutes, setCustomMinutes] = useState(25);

  const [sessions, setSessions] = useState(() =>
    readNumber(SESSIONS_KEY)
  );

  const [focusTime, setFocusTime] = useState(() =>
    Math.max(
      readNumber(FOCUS_KEY),
      readNumber(DASHBOARD_FOCUS_KEY)
    )
  );

  const [history, setHistory] = useState(readHistory);
  const [toast, setToast] = useState(null);
  const [now, setNow] = useState(Date.now());

  const completingRef = useRef(false);

  const secondsLeft = timer.running
    ? Math.max(
        0,
        Math.ceil((timer.endTime - now) / 1000)
      )
    : timer.remaining;

  const progress = Math.min(
    100,
    Math.max(
      0,
      ((timer.duration - secondsLeft) /
        timer.duration) *
        100
    )
  );

  const isFocus = timer.mode === "focus";

  const accentColor = isFocus
    ? "#a78bfa"
    : timer.mode === "short"
    ? "#34d399"
    : "#22d3ee";

  useEffect(() => {
    try {
      localStorage.setItem(
        TIMER_KEY,
        JSON.stringify(timer)
      );
    } catch {
      // Timer remains usable if storage is unavailable.
    }
  }, [timer]);

  useEffect(() => {
    if (!timer.running) return;

    const interval = setInterval(() => {
      setNow(Date.now());
    }, 250);

    return () => clearInterval(interval);
  }, [timer.running]);

  useEffect(() => {
    if (!timer.running || secondsLeft > 0) return;
    if (completingRef.current) return;

    completingRef.current = true;

    const completedMode = timer.mode;
    const completedMinutes = timer.duration / 60;

    const sessionId =
      timer.sessionId ||
      `legacy-${timer.endTime}-${timer.duration}`;

    // Prevent the same session from being counted twice.
    const existingHistory = readHistory();

    const alreadyRecorded = existingHistory.some(
      (entry) => entry.id === sessionId
    );

    setTimer((previous) => ({
      ...previous,
      running: false,
      remaining: 0,
      endTime: null,
    }));

    if (completedMode === "focus") {
      if (alreadyRecorded) {
        completingRef.current = false;
        return;
      }

      const record = {
        id: sessionId,
        type: "focus",
        durationMinutes: completedMinutes,
        completedAt: new Date().toISOString(),
      };

      const updatedHistory = [
        ...existingHistory,
        record,
      ];

      const updatedSessions =
        readNumber(SESSIONS_KEY) + 1;

      const updatedFocus =
        Math.max(
          readNumber(FOCUS_KEY),
          readNumber(DASHBOARD_FOCUS_KEY)
        ) + completedMinutes;

      try {
        // Save history before awarding XP.
        localStorage.setItem(
          HISTORY_KEY,
          JSON.stringify(updatedHistory)
        );

        localStorage.setItem(
          SESSIONS_KEY,
          String(updatedSessions)
        );

        localStorage.setItem(
          FOCUS_KEY,
          String(updatedFocus)
        );

        localStorage.setItem(
          DASHBOARD_FOCUS_KEY,
          String(updatedFocus)
        );

        setHistory(updatedHistory);
        setSessions(updatedSessions);
        setFocusTime(updatedFocus);

        addXP(50, "Pomodoro");

        window.dispatchEvent(
          new Event("focusflow:stats-updated")
        );

        setToast({
          title: "Focus Session Complete! 🎉",
          message: "+50 XP earned. Session saved to history.",
        });
      } catch {
        setToast({
          title: "Session Completed",
          message:
            "Some session data could not be saved.",
        });
      }
    } else {
      setToast({
        title: "Break Complete! ☕",
        message: "You're refreshed and ready to focus.",
      });
    }

    completingRef.current = false;
  }, [timer, secondsLeft]);

  useEffect(() => {
    if (!toast) return;

    const timeout = setTimeout(() => {
      setToast(null);
    }, 4000);

    return () => clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    document.title = `${formatTime(secondsLeft)} | FocusFlow`;

    return () => {
      document.title = "FocusFlow";
    };
  }, [secondsLeft]);

  const changeMode = (mode) => {
    const minutes = MODES[mode].minutes;

    setTimer({
      mode,
      duration: minutes * 60,
      remaining: minutes * 60,
      running: false,
      endTime: null,
      sessionId: null,
    });

    setCustomMinutes(minutes);
    setNow(Date.now());
  };

  const applyCustomTime = () => {
    const minutes = Number(customMinutes);

    if (
      !Number.isInteger(minutes) ||
      minutes < 1 ||
      minutes > 180
    ) {
      setToast({
        title: "Invalid Duration",
        message:
          "Choose a whole number between 1 and 180.",
      });
      return;
    }

    const duration = minutes * 60;

    setTimer({
      mode: "focus",
      duration,
      remaining: duration,
      running: false,
      endTime: null,
      sessionId: null,
    });

    setToast({
      title: "Custom Timer Ready",
      message: `${minutes}-minute focus session set.`,
    });
  };

  const startTimer = () => {
    if (secondsLeft <= 0 || timer.running) return;

    const currentTime = Date.now();

    setNow(currentTime);

    setTimer((previous) => ({
      ...previous,
      remaining: secondsLeft,
      running: true,
      endTime: currentTime + secondsLeft * 1000,
      sessionId:
        previous.sessionId ||
        `${currentTime}-${Math.random()
          .toString(36)
          .slice(2)}`,
    }));
  };

  const pauseTimer = () => {
    setTimer((previous) => ({
      ...previous,
      remaining: secondsLeft,
      running: false,
      endTime: null,
    }));
  };

  const resetTimer = () => {
    setTimer((previous) => ({
      ...previous,
      remaining: previous.duration,
      running: false,
      endTime: null,
      sessionId: null,
    }));

    setNow(Date.now());
  };

  const circumference = 2 * Math.PI * 116;

  const strokeOffset =
    circumference - (progress / 100) * circumference;

  const recentHistory = [...history]
    .filter((entry) => entry.type === "focus")
    .sort(
      (a, b) =>
        new Date(b.completedAt) -
        new Date(a.completedAt)
    )
    .slice(0, 5);

  return (
    <Layout>
      <div className="min-h-screen pb-12 text-white">

        {/* HEADER */}
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-widest mb-4">
            <Sparkles size={14} />
            FocusFlow Productivity
          </span>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Pomodoro{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              Pro
            </span>{" "}
            🍅
          </h1>

          <p className="text-slate-400 mt-3">
            Work with intention. Rest with purpose.
            Build unstoppable focus.
          </p>
        </div>

        {/* TIMER PANEL */}
        <div className="rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#21163d] via-slate-900 to-slate-950 p-5 sm:p-8 mb-7">

          {/* MODES */}
          <div className="flex flex-wrap justify-center gap-3 mb-9">
            {Object.entries(MODES).map(([key, mode]) => {
              const Icon = mode.icon;
              const active = timer.mode === key;

              return (
                <button
                  type="button"
                  key={key}
                  onClick={() => changeMode(key)}
                  aria-pressed={active}
                  className={`flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-sm transition-all ${
                    active
                      ? "bg-violet-600 text-white shadow-lg shadow-violet-500/20"
                      : "bg-slate-800/80 text-slate-400 hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  {mode.label}
                </button>
              );
            })}
          </div>

          {/* CIRCULAR TIMER */}
          <div className="flex justify-center">
            <div className="relative w-64 h-64 sm:w-80 sm:h-80">
              <svg
                viewBox="0 0 280 280"
                className="w-full h-full -rotate-90"
                role="img"
                aria-label={`${Math.round(progress)} percent completed`}
              >
                <circle
                  cx="140"
                  cy="140"
                  r="116"
                  stroke="#1e293b"
                  strokeWidth="13"
                  fill="none"
                />

                <circle
                  cx="140"
                  cy="140"
                  r="116"
                  stroke={accentColor}
                  strokeWidth="13"
                  fill="none"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  className="transition-all duration-500"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-5xl sm:text-6xl font-black tracking-tight tabular-nums">
                  {formatTime(secondsLeft)}
                </div>

                <p className="text-slate-400 mt-3 font-semibold">
                  {MODES[timer.mode].label}
                </p>

                <span
                  className={`mt-4 px-3 py-1 rounded-full text-xs font-bold ${
                    timer.running
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-slate-800 text-slate-400"
                  }`}
                >
                  {timer.running
                    ? "● Timer Running"
                    : secondsLeft === 0
                    ? "✓ Completed"
                    : "● Ready / Paused"}
                </span>
              </div>
            </div>
          </div>

          {/* CONTROLS */}
          <div className="flex flex-wrap justify-center gap-3 mt-9">
            {!timer.running ? (
              <button
                type="button"
                onClick={startTimer}
                disabled={secondsLeft <= 0}
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 font-black hover:brightness-110 disabled:opacity-50 transition-all"
              >
                <Play size={20} />
                Start Focus
              </button>
            ) : (
              <button
                type="button"
                onClick={pauseTimer}
                className="flex items-center gap-2 px-8 py-3.5 rounded-xl bg-amber-500 text-slate-950 font-black hover:bg-amber-400"
              >
                <Pause size={20} />
                Pause Timer
              </button>
            )}

            <button
              type="button"
              onClick={resetTimer}
              className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 font-bold"
            >
              <RotateCcw size={19} />
              Reset
            </button>
          </div>

          <p className="text-center text-slate-500 text-sm mt-6">
            {isFocus
              ? "Complete a focus session to earn +50 XP ⚡"
              : "Break sessions help you recharge. No XP is awarded."}
          </p>
        </div>

        {/* CUSTOM TIMER */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 mb-7">
          <div className="flex items-center gap-3 mb-5">
            <Settings2
              size={23}
              className="text-violet-400"
            />

            <div>
              <h2 className="text-xl font-black">
                Custom Focus Timer
              </h2>

              <p className="text-slate-400 text-sm">
                Choose a duration that works for you.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <input
              type="number"
              min="1"
              max="180"
              step="1"
              aria-label="Custom focus minutes"
              value={customMinutes}
              onChange={(event) =>
                setCustomMinutes(event.target.value)
              }
              className="w-36 p-3.5 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-violet-500"
            />

            <button
              type="button"
              onClick={applyCustomTime}
              className="px-6 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 font-bold"
            >
              Apply Duration
            </button>
          </div>
        </div>

        {/* STATS */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          <StatCard
            icon={CheckCircle2}
            title="Sessions Completed"
            value={sessions}
            color="text-emerald-400"
          />

          <StatCard
            icon={Clock3}
            title="Total Focus Time"
            value={formatFocusTime(focusTime)}
            color="text-cyan-400"
          />

          <StatCard
            icon={Trophy}
            title="Focus Rewards"
            value={`${sessions * 50} XP`}
            color="text-yellow-400"
          />
        </div>

        {/* SESSION HISTORY */}
        <div className="mt-8 rounded-3xl border border-slate-800 bg-slate-900/80 p-6">
          <div className="flex items-center gap-3 mb-6">
            <History
              size={25}
              className="text-violet-400"
            />

            <div>
              <h2 className="text-2xl font-black">
                Recent Focus Sessions
              </h2>

              <p className="text-slate-400 text-sm mt-1">
                Your latest completed focus sessions.
              </p>
            </div>
          </div>

          {recentHistory.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-4xl mb-3">🍅</div>

              <p className="text-slate-400">
                No dated focus sessions recorded yet.
              </p>

              <p className="text-slate-500 text-xs mt-2">
                Your previous session totals remain saved.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentHistory.map((session) => (
                <div
                  key={session.id}
                  className="flex flex-wrap justify-between items-center gap-4 rounded-2xl bg-slate-800/60 border border-slate-700/50 p-4"
                >
                  <div>
                    <p className="font-bold">
                      🍅 Focus Session
                    </p>

                    <p className="text-slate-400 text-xs mt-2">
                      {formatHistoryDate(session.completedAt)}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-black text-cyan-400">
                      {session.durationMinutes} min
                    </p>

                    <p className="text-yellow-400 text-xs font-bold mt-1">
                      +50 XP
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MOTIVATION */}
        <div className="mt-8 rounded-3xl bg-violet-500/10 border border-violet-500/20 p-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-violet-500/20 flex items-center justify-center">
            <Target
              size={26}
              className="text-violet-400"
            />
          </div>

          <div>
            <h3 className="font-black text-lg">
              Focus is your superpower.
            </h3>

            <p className="text-slate-400 text-sm mt-1">
              One focused session at a time, you're
              building a stronger and more productive you.
            </p>
          </div>
        </div>

        {/* TOAST */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-4 left-4 sm:left-auto sm:w-80 z-50 bg-slate-900 border border-violet-500/30 rounded-2xl p-5 shadow-2xl"
          >
            <div className="flex justify-between gap-3">
              <div>
                <h4 className="font-black text-violet-300">
                  {toast.title}
                </h4>

                <p className="text-slate-400 text-sm mt-2">
                  {toast.message}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
                className="text-slate-400 hover:text-white"
              >
                ✕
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
  title,
  value,
  color,
}) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 hover:border-violet-500/30 hover:-translate-y-1 transition-all duration-300">
      <div className={`mb-5 ${color}`}>
        <Icon size={28} />
      </div>

      <p className="text-slate-400 text-sm">
        {title}
      </p>

      <p className={`text-3xl font-black mt-3 ${color}`}>
        {value}
      </p>
    </div>
  );
}