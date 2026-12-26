import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useXP } from "../context/XpContext";

import {
  Search,
  Zap,
  Trophy,
  Settings,
  UserRound,
  Sparkles,
  LayoutDashboard,
  ListTodo,
  Timer,
  BarChart3,
  Flame,
  Target,
  X,
  ArrowRight,
} from "lucide-react";

const pages = [
  {
    name: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Tasks",
    path: "/tasks",
    icon: ListTodo,
  },
  {
    name: "Pomodoro",
    path: "/pomodoro",
    icon: Timer,
  },
  {
    name: "Analytics",
    path: "/analytics",
    icon: BarChart3,
  },
  {
    name: "Habits",
    path: "/habits",
    icon: Flame,
  },
  {
    name: "Skills",
    path: "/skills",
    icon: Target,
  },
  {
    name: "Achievements",
    path: "/achievements",
    icon: Trophy,
  },
  {
    name: "Settings",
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

export default function Navbar() {
  const { xp, level } = useXP();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(readProfile);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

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

  const filteredPages = search.trim()
    ? pages.filter((page) =>
        page.name
          .toLowerCase()
          .includes(search.toLowerCase().trim())
      )
    : [];

  const goToPage = (path) => {
    navigate(path);
    setSearch("");
    setSearchOpen(false);
  };

  const handleSearch = (event) => {
    event.preventDefault();

    if (filteredPages.length > 0) {
      goToPage(filteredPages[0].path);
    }
  };

  return (
    <nav className="relative z-30 w-full mb-8">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 backdrop-blur-xl px-4 sm:px-6 py-4 shadow-xl">

        <div className="flex flex-wrap items-center justify-between gap-4">

          {/* BRAND */}
          <Link
            to="/"
            className="hidden xl:flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Sparkles size={21} />
            </div>

            <div>
              <h2 className="font-black text-lg leading-none">
                FocusFlow
                <span className="text-violet-400">
                  {" "}Pro
                </span>
              </h2>

              <p className="text-[10px] text-slate-500 mt-1">
                Productivity Workspace
              </p>
            </div>
          </Link>

          {/* SEARCH */}
          <div className="relative flex-1 min-w-0 max-w-lg">
            <form onSubmit={handleSearch}>
              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setSearchOpen(true);
                  }}
                  onFocus={() => setSearchOpen(true)}
                  onKeyDown={(event) => {
                    if (event.key === "Escape") {
                      setSearchOpen(false);
                    }
                  }}
                  placeholder="Search pages..."
                  aria-label="Search FocusFlow pages"
                  className="w-full bg-slate-800/80 border border-slate-700 rounded-xl py-3 pl-11 pr-10 text-sm outline-none focus:border-violet-500"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setSearchOpen(false);
                    }}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    <X size={17} />
                  </button>
                )}
              </div>
            </form>

            {/* SEARCH RESULTS */}
            {searchOpen && search.trim() && (
              <div className="absolute top-full left-0 right-0 mt-2 rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden z-50">
                {filteredPages.length > 0 ? (
                  filteredPages.map((page) => {
                    const Icon = page.icon;

                    return (
                      <button
                        type="button"
                        key={page.path}
                        onClick={() => goToPage(page.path)}
                        className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-violet-500/10 transition-colors"
                      >
                        <Icon
                          size={18}
                          className="text-violet-400"
                        />

                        <span className="flex-1 text-sm font-semibold">
                          {page.name}
                        </span>

                        <ArrowRight
                          size={16}
                          className="text-slate-500"
                        />
                      </button>
                    );
                  })
                ) : (
                  <p className="px-4 py-4 text-sm text-slate-400">
                    No matching pages found.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* RIGHT SIDE */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* XP BADGE */}
            <Link
              to="/achievements"
              title="View Achievements"
              className="flex items-center gap-2 px-3 sm:px-4 py-2.5 rounded-xl bg-yellow-500/10 border border-yellow-500/20 hover:bg-yellow-500/15 transition-colors"
            >
              <Zap
                size={18}
                className="text-yellow-400"
              />

              <div>
                <p className="text-sm font-black text-yellow-400">
                  {Number(xp || 0).toLocaleString("en-IN")}
                </p>

                <p className="text-[10px] text-slate-400">
                  Total XP
                </p>
              </div>
            </Link>

            {/* LEVEL */}
            <div className="hidden sm:flex items-center gap-2 px-4 py-2.5 rounded-xl bg-violet-500/10 border border-violet-500/20">
              <Trophy
                size={18}
                className="text-violet-400"
              />

              <div>
                <p className="text-sm font-black">
                  Level {level}
                </p>

                <p className="text-[10px] text-slate-400">
                  Your Rank
                </p>
              </div>
            </div>

            {/* SETTINGS */}
            <Link
              to="/settings"
              aria-label="Open Settings"
              title="Settings"
              className="p-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 hover:text-violet-400 hover:border-violet-500/40 transition-colors"
            >
              <Settings size={20} />
            </Link>

            {/* PROFILE */}
            <Link
              to="/settings"
              title={profile.email || profile.name}
              className="flex items-center gap-3 p-1.5 pr-3 rounded-xl bg-slate-800/70 border border-slate-700 hover:border-violet-500/40 transition-colors"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center font-black">
                {profile.name.charAt(0).toUpperCase()}
              </div>

              <div className="hidden lg:block">
                <p className="text-sm font-bold max-w-28 truncate">
                  {profile.name}
                </p>

                <p className="text-[10px] text-slate-400">
                  My Profile
                </p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}