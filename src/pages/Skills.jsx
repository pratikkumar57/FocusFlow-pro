import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";

import {
  Plus,
  Search,
  Trash2,
  Pencil,
  Save,
  X,
  Trophy,
  Zap,
  Target,
  Sparkles,
  TrendingUp,
  BookOpen,
  Award,
  Star,
  Code2,
  Brain,
  Filter,
  ArrowUpDown,
  CheckCircle2,
} from "lucide-react";

const STORAGE_KEY = "focusflow_skills";

const DEFAULT_SKILLS = [
  {
    id: 1,
    name: "Python",
    xp: 450,
    level: 5,
  },
  {
    id: 2,
    name: "JavaScript",
    xp: 300,
    level: 4,
  },
];

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

function getLevel(xp) {
  return Math.floor(xp / 100) + 1;
}

function getRank(level) {
  if (level >= 50) {
    return {
      name: "Master",
      color: "text-pink-400",
      bg: "bg-pink-500/15 border-pink-500/30",
    };
  }

  if (level >= 25) {
    return {
      name: "Expert",
      color: "text-yellow-400",
      bg: "bg-yellow-500/15 border-yellow-500/30",
    };
  }

  if (level >= 15) {
    return {
      name: "Advanced",
      color: "text-purple-400",
      bg: "bg-purple-500/15 border-purple-500/30",
    };
  }

  if (level >= 5) {
    return {
      name: "Intermediate",
      color: "text-cyan-400",
      bg: "bg-cyan-500/15 border-cyan-500/30",
    };
  }

  return {
    name: "Beginner",
    color: "text-emerald-400",
    bg: "bg-emerald-500/15 border-emerald-500/30",
  };
}

function getSkillIcon(name) {
  const lower = name.toLowerCase();

  if (
    lower.includes("python") ||
    lower.includes("javascript") ||
    lower.includes("java") ||
    lower.includes("react") ||
    lower.includes("web") ||
    lower.includes("code")
  ) {
    return Code2;
  }

  if (
    lower.includes("machine") ||
    lower.includes("ai") ||
    lower.includes("data")
  ) {
    return Brain;
  }

  return BookOpen;
}

function readSkills() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return DEFAULT_SKILLS;

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) return DEFAULT_SKILLS;

    return parsed
      .filter(
        (skill) =>
          skill &&
          typeof skill === "object" &&
          skill.id !== undefined
      )
      .map((skill) => {
        const xp = Math.max(
          0,
          Number(skill.xp) || 0
        );

        return {
          ...skill,
          name: String(skill.name || "Untitled Skill"),
          xp,
          level: getLevel(xp),
        };
      });
  } catch {
    return DEFAULT_SKILLS;
  }
}

export default function Skills() {
  const [skills, setSkills] = useState(readSkills);

  const [skillName, setSkillName] = useState("");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("Highest XP");

  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(skills)
      );
    } catch {
      setToast({
        title: "Storage Error",
        message: "Unable to save your skills.",
      });
    }
  }, [skills]);

  useEffect(() => {
    if (!toast) return;

    const timeout = setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => clearTimeout(timeout);
  }, [toast]);

  const totalXP = skills.reduce(
    (sum, skill) => sum + skill.xp,
    0
  );

  const averageLevel = skills.length
    ? (
        skills.reduce(
          (sum, skill) => sum + skill.level,
          0
        ) / skills.length
      ).toFixed(1)
    : "0.0";

  const topSkill = skills.length
    ? skills.reduce((best, skill) =>
        skill.xp > best.xp ? skill : best
      )
    : null;

  const advancedSkills = skills.filter(
    (skill) => skill.level >= 15
  ).length;

  const filteredSkills = useMemo(() => {
    const result = skills.filter((skill) =>
      skill.name
        .toLowerCase()
        .includes(search.trim().toLowerCase())
    );

    result.sort((a, b) => {
      if (sortBy === "Lowest XP") {
        return a.xp - b.xp;
      }

      if (sortBy === "Name") {
        return a.name.localeCompare(b.name);
      }

      return b.xp - a.xp;
    });

    return result;
  }, [skills, search, sortBy]);

  const addSkill = (event) => {
    event.preventDefault();

    const name = skillName.trim();

    if (!name) {
      setToast({
        title: "Skill Name Required",
        message: "Please enter a skill name.",
      });
      return;
    }

    const exists = skills.some(
      (skill) =>
        skill.name.toLowerCase() === name.toLowerCase()
    );

    if (exists) {
      setToast({
        title: "Skill Already Exists",
        message: "You're already tracking this skill.",
      });
      return;
    }

    const newSkill = {
      id: Date.now() + Math.random(),
      name,
      xp: 0,
      level: 1,
    };

    setSkills((previous) => [
      ...previous,
      newSkill,
    ]);

    setSkillName("");

    setToast({
      title: "New Skill Added!",
      message: `Start leveling up ${name}.`,
    });
  };

  const addSkillXP = (id) => {
    const selected = skills.find(
      (skill) => skill.id === id
    );

    if (!selected) return;

    const newXP = selected.xp + 50;
    const newLevel = getLevel(newXP);
    const leveledUp = newLevel > selected.level;

    setSkills((previous) =>
      previous.map((skill) =>
        skill.id === id
          ? {
              ...skill,
              xp: newXP,
              level: newLevel,
            }
          : skill
      )
    );

    setToast({
      title: leveledUp
        ? "Level Up! 🎉"
        : "Skill XP Added! ⚡",
      message: leveledUp
        ? `${selected.name} reached Level ${newLevel}!`
        : `${selected.name} earned +50 skill XP.`,
    });
  };

  const deleteSkill = (id) => {
    const selected = skills.find(
      (skill) => skill.id === id
    );

    if (!selected) return;

    if (
      !window.confirm(
        `Delete "${selected.name}"?`
      )
    ) {
      return;
    }

    setSkills((previous) =>
      previous.filter((skill) => skill.id !== id)
    );

    setToast({
      title: "Skill Deleted",
      message: "Skill removed successfully.",
    });
  };

  const startEditing = (skill) => {
    setEditingId(skill.id);
    setEditName(skill.name);
  };

  const saveEdit = (id) => {
    const name = editName.trim();

    if (!name) {
      setToast({
        title: "Invalid Skill Name",
        message: "Skill name cannot be empty.",
      });
      return;
    }

    const duplicate = skills.some(
      (skill) =>
        skill.id !== id &&
        skill.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      setToast({
        title: "Duplicate Skill",
        message: "Another skill already uses this name.",
      });
      return;
    }

    setSkills((previous) =>
      previous.map((skill) =>
        skill.id === id
          ? { ...skill, name }
          : skill
      )
    );

    setEditingId(null);

    setToast({
      title: "Skill Updated",
      message: "Changes saved successfully.",
    });
  };

  return (
    <Layout>
      <div className="min-h-screen pb-12 text-white">

        {/* HEADER */}
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-widest mb-4">
            <Sparkles size={14} />
            FocusFlow Skill Development
          </span>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Skills{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              Tracker
            </span>{" "}
            🎯
          </h1>

          <p className="text-slate-400 mt-3">
            Track your learning, master new abilities,
            and level up your personal development.
          </p>
        </div>

        {/* HERO */}
        <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#21163d] via-slate-900 to-slate-950 p-6 sm:p-8 mb-7">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-violet-500/10 blur-3xl rounded-full pointer-events-none" />

          <div className="relative grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center gap-2 text-violet-300 text-sm font-bold">
                <TrendingUp size={18} />
                Your Learning Journey
              </div>

              <h2 className="text-3xl font-black mt-4">
                Learn. Practice.
                <br />
                <span className="text-cyan-400">
                  Level Up.
                </span>
              </h2>

              <p className="text-slate-400 mt-4 max-w-lg">
                Every practice session makes you stronger.
                Keep improving your skills and unlock
                higher mastery ranks.
              </p>

              <div className="flex items-center gap-2 mt-5 text-yellow-400 font-bold text-sm">
                <Zap size={18} />
                +50 Skill XP for each practice update
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-slate-400 text-sm">
                    Your Strongest Skill
                  </p>

                  <h3 className="text-2xl font-black mt-2">
                    {topSkill?.name || "No Skills Yet"}
                  </h3>

                  <p className="text-yellow-400 font-bold mt-2">
                    {topSkill
                      ? `Level ${topSkill.level}`
                      : "Start learning today"}
                  </p>
                </div>

                <div className="w-16 h-16 rounded-2xl bg-yellow-500/15 flex items-center justify-center">
                  <Trophy
                    size={31}
                    className="text-yellow-400"
                  />
                </div>
              </div>

              {topSkill && (
                <div className="mt-6">
                  <div className="flex justify-between text-sm mb-3">
                    <span className="text-slate-400">
                      Next Level Progress
                    </span>

                    <span className="font-bold text-cyan-400">
                      {topSkill.xp % 100}%
                    </span>
                  </div>

                  <ProgressBar
                    value={topSkill.xp % 100}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={Target}
            label="Total Skills"
            value={skills.length}
            color="text-violet-400"
          />

          <StatCard
            icon={Zap}
            label="Total Skill XP"
            value={formatNumber(totalXP)}
            color="text-yellow-400"
          />

          <StatCard
            icon={TrendingUp}
            label="Average Level"
            value={averageLevel}
            color="text-cyan-400"
          />

          <StatCard
            icon={Award}
            label="Advanced Skills"
            value={advancedSkills}
            color="text-emerald-400"
          />
        </div>

        {/* ADD SKILL */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 mb-8">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-11 h-11 rounded-2xl bg-violet-500/15 text-violet-400 flex items-center justify-center">
              <Plus size={23} />
            </div>

            <div>
              <h2 className="text-xl font-black">
                Add New Skill
              </h2>

              <p className="text-slate-400 text-sm">
                Start tracking a new learning goal.
              </p>
            </div>
          </div>

          <form
            onSubmit={addSkill}
            className="flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              maxLength={100}
              value={skillName}
              onChange={(e) =>
                setSkillName(e.target.value)
              }
              placeholder="Example: Machine Learning, DSA, SQL..."
              aria-label="New skill name"
              className="flex-1 min-w-0 p-3.5 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-violet-500"
            />

            <button
              type="submit"
              className="flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 font-black hover:brightness-110 transition-all"
            >
              <Plus size={19} />
              Add Skill
            </button>
          </form>
        </div>

        {/* SKILL LIST HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black">
              Your Skill Collection
            </h2>

            <p className="text-slate-400 text-sm mt-1">
              {filteredSkills.length} skill(s) displayed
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
                aria-label="Search skills"
                placeholder="Search skills..."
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
                aria-label="Sort skills"
                value={sortBy}
                onChange={(e) =>
                  setSortBy(e.target.value)
                }
                className="bg-transparent py-3 outline-none text-sm"
              >
                <option>Highest XP</option>
                <option>Lowest XP</option>
                <option>Name</option>
              </select>
            </div>
          </div>
        </div>

        {/* SKILL CARDS */}
        <div className="grid lg:grid-cols-2 gap-5">
          {filteredSkills.map((skill) => {
            const rank = getRank(skill.level);
            const Icon = getSkillIcon(skill.name);
            const progress = skill.xp % 100;
            const remaining = 100 - progress;
            const isEditing = editingId === skill.id;

            return (
              <div
                key={skill.id}
                className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 hover:border-violet-500/30 hover:-translate-y-1 transition-all duration-300"
              >
                {isEditing ? (
                  <div className="space-y-4">
                    <input
                      type="text"
                      maxLength={100}
                      aria-label="Edit skill name"
                      value={editName}
                      onChange={(e) =>
                        setEditName(e.target.value)
                      }
                      className="w-full p-3 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-violet-500"
                    />

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          saveEdit(skill.id)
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
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-14 h-14 shrink-0 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
                          <Icon
                            size={28}
                            className="text-violet-400"
                          />
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-xl font-black break-words">
                            {skill.name}
                          </h3>

                          <div className="flex flex-wrap gap-2 mt-2">
                            <span
                              className={`px-3 py-1 rounded-full border text-xs font-bold ${rank.bg} ${rank.color}`}
                            >
                              {rank.name}
                            </span>

                            <span className="px-3 py-1 rounded-full bg-slate-800 text-slate-300 text-xs font-bold">
                              Level {skill.level}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="text-2xl">🏆</div>
                    </div>

                    <div className="mt-7">
                      <div className="flex justify-between items-end gap-3 mb-3">
                        <div>
                          <p className="text-slate-400 text-xs">
                            Skill Experience
                          </p>

                          <p className="text-2xl font-black text-yellow-400 mt-1">
                            {formatNumber(skill.xp)} XP
                          </p>
                        </div>

                        <span className="text-sm text-cyan-400 font-bold">
                          {progress}%
                        </span>
                      </div>

                      <ProgressBar value={progress} />

                      <p className="text-slate-500 text-xs mt-3">
                        {remaining} XP to Level{" "}
                        {skill.level + 1}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3 mt-6">
                      <button
                        type="button"
                        onClick={() =>
                          addSkillXP(skill.id)
                        }
                        className="flex-1 min-w-32 flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 font-black hover:brightness-110 transition-all"
                      >
                        <Zap size={18} />
                        +50 Skill XP
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          startEditing(skill)
                        }
                        aria-label={`Edit ${skill.name}`}
                        className="p-3 rounded-xl bg-slate-800 text-blue-400 hover:bg-slate-700"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          deleteSkill(skill.id)
                        }
                        aria-label={`Delete ${skill.name}`}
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
        {filteredSkills.length === 0 && (
          <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/50 p-12 text-center">
            <div className="text-5xl mb-5">🎯</div>

            <h3 className="text-2xl font-black">
              {skills.length === 0
                ? "Start Your Learning Journey"
                : "No Matching Skills"}
            </h3>

            <p className="text-slate-400 mt-3">
              {skills.length === 0
                ? "Add your first skill and start leveling up."
                : "Try searching for another skill."}
            </p>
          </div>
        )}

        {/* FOOTER */}
        <div className="mt-10 text-center text-slate-500 text-sm">
          ✨ FocusFlow Pro • Learn continuously.
          Grow consistently.
        </div>

        {/* TOAST */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-4 left-4 sm:left-auto sm:w-80 z-50 rounded-2xl bg-slate-900 border border-violet-500/30 p-5 shadow-2xl"
          >
            <div className="flex justify-between gap-3">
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

function ProgressBar({ value }) {
  const progress = Math.min(
    100,
    Math.max(0, Number(value) || 0)
  );

  return (
    <div
      className="h-3 bg-slate-800 rounded-full overflow-hidden"
      role="progressbar"
      aria-valuenow={progress}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-all duration-700"
        style={{ width: `${progress}%` }}
      />
    </div>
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