import {
  Code2,
  Brain,
  BookOpen,
  Trophy,
  Zap,
  TrendingUp,
  Sparkles,
} from "lucide-react";

function getSkillDetails(name = "") {
  const skill = String(name).toLowerCase();

  if (
    skill.includes("python") ||
    skill.includes("javascript") ||
    skill.includes("java") ||
    skill.includes("react") ||
    skill.includes("web")
  ) {
    return {
      icon: Code2,
      color: "text-violet-400",
      background: "from-violet-500/20 to-purple-500/5",
    };
  }

  if (
    skill.includes("machine learning") ||
    skill.includes("data science") ||
    skill.includes("artificial intelligence") ||
    skill.includes("ai")
  ) {
    return {
      icon: Brain,
      color: "text-cyan-400",
      background: "from-cyan-500/20 to-blue-500/5",
    };
  }

  return {
    icon: BookOpen,
    color: "text-emerald-400",
    background: "from-emerald-500/20 to-teal-500/5",
  };
}

function getRank(level) {
  if (level >= 50) return "Master";
  if (level >= 25) return "Expert";
  if (level >= 15) return "Advanced";
  if (level >= 5) return "Intermediate";
  return "Beginner";
}

export default function SkillCard({
  skill = "Unnamed Skill",
  level = 1,
  progress = 0,
}) {
  const safeLevel = Math.max(
    1,
    Math.floor(Number(level) || 1)
  );

  const safeProgress = Math.min(
    100,
    Math.max(0, Number(progress) || 0)
  );

  const details = getSkillDetails(skill);
  const Icon = details.icon;
  const rank = getRank(safeLevel);

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br ${details.background} p-6 hover:border-violet-500/40 hover:-translate-y-1 hover:shadow-xl transition-all duration-300`}
    >
      {/* HEADER */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-14 h-14 shrink-0 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
            <Icon
              size={28}
              className={details.color}
            />
          </div>

          <div className="min-w-0">
            <h3 className="text-xl font-black text-white break-words">
              {skill}
            </h3>

            <div className="flex items-center gap-2 mt-2">
              <Sparkles
                size={14}
                className="text-yellow-400"
              />

              <span className="text-xs text-slate-400">
                Skill Development
              </span>
            </div>
          </div>
        </div>

        <div className="shrink-0 rounded-xl bg-violet-500/15 border border-violet-500/30 px-3 py-2 text-center">
          <span className="block text-[10px] uppercase tracking-wider text-violet-300">
            Level
          </span>

          <span className="text-xl font-black text-white">
            {safeLevel}
          </span>
        </div>
      </div>

      {/* RANK */}
      <div className="flex flex-wrap items-center justify-between gap-3 mt-6">
        <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-xs font-bold">
          <Trophy size={14} />
          {rank}
        </span>

        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
          <TrendingUp size={15} />
          Level {safeLevel + 1} Next
        </span>
      </div>

      {/* PROGRESS */}
      <div className="mt-7">
        <div className="flex justify-between items-center gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Zap
              size={16}
              className="text-yellow-400"
            />

            <span className="text-sm font-semibold text-slate-300">
              Level Progress
            </span>
          </div>

          <span className="text-sm font-black text-cyan-400">
            {Math.round(safeProgress)}%
          </span>
        </div>

        <div
          className="w-full h-3 rounded-full bg-slate-800 overflow-hidden"
          role="progressbar"
          aria-label={`${skill} level progress`}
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

        <div className="flex justify-between mt-3 text-xs text-slate-400">
          <span>
            {Math.round(safeProgress)}% Complete
          </span>

          <span>
            {Math.round(100 - safeProgress)}% Remaining
          </span>
        </div>
      </div>

      {/* FOOTER */}
      <div className="mt-6 pt-4 border-t border-white/10">
        <p className="text-xs text-slate-500">
          ✨ Keep practicing to unlock your next level.
        </p>
      </div>
    </div>
  );
}