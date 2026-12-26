import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { useXP } from "../context/XpContext";

import {
  LayoutDashboard,
  ListTodo,
  Timer,
  BarChart3,
  Flame,
  Target,
  Settings,
  UserRound,
  Trophy,
  Sparkles,
  Zap,
  ChevronRight,
} from "lucide-react";

const menuItems = [
  {
    label: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    label: "Tasks",
    path: "/tasks",
    icon: ListTodo,
  },
  {
    label: "Pomodoro",
    path: "/pomodoro",
    icon: Timer,
  },
  {
    label: "Analytics",
    path: "/analytics",
    icon: BarChart3,
  },
  {
    label: "Habits",
    path: "/habits",
    icon: Flame,
  },
  {
    label: "Skills",
    path: "/skills",
    icon: Target,
  },
  {
    label: "Achievements",
    path: "/achievements",
    icon: Trophy,
  },
];

const bottomItems = [
  {
    label: "About Developer",
    path: "/about",
    icon: UserRound,
  },
  {
    label: "Settings",
    path: "/settings",
    icon: Settings,
  },
];

function readProfile() {
  try {
    const saved = JSON.parse(
      localStorage.getItem("focusflow_settings") || "{}"
    );

    return {
      name:
        typeof saved.name === "string" &&
        saved.name.trim()
          ? saved.name.trim()
          : "Pratik",

      email:
        typeof saved.email === "string"
          ? saved.email
          : "",
    };
  } catch {
    return {
      name: "Pratik",
      email: "",
    };
  }
}

export default function Sidebar() {
  const {
    xp,
    level,
    levelTitle,
    levelProgress,
    nextLevelXP,
  } = useXP();

  const [profile, setProfile] = useState(readProfile);

  useEffect(() => {
    const syncProfile = () => {
      setProfile(readProfile());
    };

    window.addEventListener(
      "focusflow:settings-updated",
      syncProfile
    );

    window.addEventListener("storage", syncProfile);
    window.addEventListener("focus", syncProfile);

    return () => {
      window.removeEventListener(
        "focusflow:settings-updated",
        syncProfile
      );

      window.removeEventListener("storage", syncProfile);
      window.removeEventListener("focus", syncProfile);
    };
  }, []);

  const safeProgress = Math.min(
    100,
    Math.max(0, Number(levelProgress) || 0)
  );

  return (
    <aside className="w-64 h-full min-h-screen bg-slate-900/95 border-r border-slate-800 flex flex-col">

      {/* BRAND */}
      <div className="px-5 pt-7 pb-6 border-b border-slate-800/70">
        <NavLink
          to="/"
          className="flex items-center gap-3"
        >
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Sparkles size={23} />
          </div>

          <div>
            <h1 className="text-xl font-black tracking-tight leading-none">
              Focus
              <span className="text-violet-400">
                Flow
              </span>
            </h1>

            <p className="text-[10px] text-slate-500 mt-1 font-bold tracking-widest uppercase">
              Pro Workspace
            </p>
          </div>
        </NavLink>
      </div>

      {/* NAVIGATION */}
      <nav
        aria-label="Main navigation"
        className="flex-1 px-3 py-6 space-y-1"
      >
        <p className="px-4 mb-3 text-[10px] uppercase tracking-[0.2em] font-black text-slate-500">
          Workspace
        </p>

        {menuItems.map((item) => (
          <SidebarLink
            key={item.path}
            {...item}
          />
        ))}

        <div className="pt-6">
          <p className="px-4 mb-3 text-[10px] uppercase tracking-[0.2em] font-black text-slate-500">
            Account
          </p>

          {bottomItems.map((item) => (
            <SidebarLink
              key={item.path}
              {...item}
            />
          ))}
        </div>
      </nav>

      {/* XP PROGRESS PANEL */}
      <div className="px-4 pb-4">
        <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/15 to-fuchsia-500/5 p-4">

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Zap
                size={17}
                className="text-yellow-400"
              />

              <span className="text-xs font-bold text-slate-300">
                Level Progress
              </span>
            </div>

            <span className="text-xs font-black text-violet-300">
              {Math.round(safeProgress)}%
            </span>
          </div>

          <div
            className="mt-3 h-2 bg-slate-800 rounded-full overflow-hidden"
            role="progressbar"
            aria-label="Level progress"
            aria-valuenow={Math.round(safeProgress)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-all duration-700"
              style={{
                width: `${safeProgress}%`,
              }}
            />
          </div>

          <div className="flex justify-between items-center mt-3">
            <span className="text-xs text-slate-400">
              Level {level}
            </span>

            <span className="text-xs font-bold text-yellow-400">
              {Number(xp || 0).toLocaleString("en-IN")} XP
            </span>
          </div>

          <div className="mt-3 pt-3 border-t border-white/10">
            <p className="text-xs font-bold text-violet-300">
              {levelTitle}
            </p>

            <p className="text-[11px] text-slate-500 mt-1">
              {Math.max(
                0,
                Number(nextLevelXP || 0) - Number(xp || 0)
              ).toLocaleString("en-IN")}{" "}
              XP to next level
            </p>
          </div>
        </div>
      </div>

      {/* PROFILE */}
      <NavLink
        to="/settings"
        className="mx-4 mb-5 rounded-2xl bg-slate-800/70 border border-slate-700/60 p-3 flex items-center gap-3 hover:border-violet-500/40 transition-colors"
      >
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center font-black shrink-0">
          {profile.name.charAt(0).toUpperCase()}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold truncate">
            {profile.name}
          </p>

          <p className="text-[11px] text-slate-400 truncate">
            {profile.email || "My Profile"}
          </p>
        </div>

        <ChevronRight
          size={17}
          className="text-slate-500"
        />
      </NavLink>
    </aside>
  );
}

function SidebarLink({ label, path, icon: Icon }) {
  return (
    <NavLink
      to={path}
      end={path === "/"}
      className={({ isActive }) =>
        `group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
          isActive
            ? "bg-gradient-to-r from-violet-600/25 to-fuchsia-600/10 text-violet-300 border border-violet-500/25 shadow-sm"
            : "text-slate-400 border border-transparent hover:bg-slate-800 hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={19}
            className={
              isActive
                ? "text-violet-400"
                : "text-slate-500 group-hover:text-violet-400"
            }
          />

          <span className="flex-1">
            {label}
          </span>

          {isActive && (
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
          )}
        </>
      )}
    </NavLink>
  );
}