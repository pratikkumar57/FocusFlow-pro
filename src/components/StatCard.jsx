import {
  TrendingUp,
  TrendingDown,
  Minus,
  Activity,
} from "lucide-react";

const themes = {
  purple: {
    gradient: "from-violet-500/20 via-purple-500/5 to-transparent",
    border: "hover:border-violet-500/40",
    icon: "text-violet-400",
    iconBg: "bg-violet-500/15",
    value: "text-violet-300",
  },
  blue: {
    gradient: "from-blue-500/20 via-cyan-500/5 to-transparent",
    border: "hover:border-blue-500/40",
    icon: "text-cyan-400",
    iconBg: "bg-cyan-500/15",
    value: "text-cyan-300",
  },
  green: {
    gradient: "from-emerald-500/20 via-green-500/5 to-transparent",
    border: "hover:border-emerald-500/40",
    icon: "text-emerald-400",
    iconBg: "bg-emerald-500/15",
    value: "text-emerald-300",
  },
  orange: {
    gradient: "from-orange-500/20 via-amber-500/5 to-transparent",
    border: "hover:border-orange-500/40",
    icon: "text-orange-400",
    iconBg: "bg-orange-500/15",
    value: "text-orange-300",
  },
  yellow: {
    gradient: "from-yellow-500/20 via-amber-500/5 to-transparent",
    border: "hover:border-yellow-500/40",
    icon: "text-yellow-400",
    iconBg: "bg-yellow-500/15",
    value: "text-yellow-300",
  },
  pink: {
    gradient: "from-pink-500/20 via-rose-500/5 to-transparent",
    border: "hover:border-pink-500/40",
    icon: "text-pink-400",
    iconBg: "bg-pink-500/15",
    value: "text-pink-300",
  },
};

export default function StatCard({
  title,
  label,
  value = 0,
  icon,
  subtitle,
  color = "purple",
  trend,
  trendLabel,
  className = "",
}) {
  const theme = themes[color] || themes.purple;

  const Icon =
    typeof icon === "function" ? icon : null;

  const numericTrend = Number(trend);

  const hasTrend =
    trend !== undefined &&
    trend !== null &&
    trend !== "" &&
    Number.isFinite(numericTrend);

  const TrendIcon = hasTrend
    ? numericTrend > 0
      ? TrendingUp
      : numericTrend < 0
      ? TrendingDown
      : Minus
    : null;

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br ${theme.gradient} p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${theme.border} ${className}`}
    >
      {/* DECORATIVE GLOW */}
      <div className="absolute -top-12 -right-12 w-32 h-32 rounded-full bg-white/5 blur-3xl pointer-events-none" />

      <div className="relative">

        {/* ICON */}
        <div className="flex justify-between items-start gap-3">
          <div
            className={`w-12 h-12 rounded-2xl ${theme.iconBg} flex items-center justify-center ${theme.icon}`}
          >
            {Icon ? (
              <Icon size={25} />
            ) : icon ? (
              icon
            ) : (
              <Activity size={25} />
            )}
          </div>

          {hasTrend && (
            <div
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                numericTrend > 0
                  ? "bg-emerald-500/10 text-emerald-400"
                  : numericTrend < 0
                  ? "bg-rose-500/10 text-rose-400"
                  : "bg-slate-700 text-slate-300"
              }`}
            >
              <TrendIcon size={13} />

              {numericTrend > 0 ? "+" : ""}
              {numericTrend}%
            </div>
          )}
        </div>

        {/* TITLE */}
        <p className="text-slate-400 text-sm font-medium mt-6">
          {title || label || "Statistic"}
        </p>

        {/* VALUE */}
        <h3
          className={`text-3xl sm:text-4xl font-black tracking-tight mt-2 ${theme.value}`}
        >
          {value}
        </h3>

        {/* SUBTITLE */}
        {(subtitle || trendLabel) && (
          <p className="text-slate-500 text-xs mt-3">
            {subtitle || trendLabel}
          </p>
        )}
      </div>
    </div>
  );
}