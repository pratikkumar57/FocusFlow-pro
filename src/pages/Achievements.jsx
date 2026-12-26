import { useEffect, useMemo, useState } from "react";
import Layout from "../components/Layout";
import { useXP } from "../context/XpContext";

const CLAIMED_KEY = "focusflow_claimed_achievements";

const achievements = [
  {
    id: 1,
    title: "First Steps",
    description: "Begin your productivity journey.",
    icon: "🌱",
    requirement: 100,
    reward: 50,
    rarity: "Common",
    color: "emerald",
  },
  {
    id: 2,
    title: "Rising Star",
    description: "Your consistency is starting to shine.",
    icon: "⭐",
    requirement: 500,
    reward: 100,
    rarity: "Common",
    color: "blue",
  },
  {
    id: 3,
    title: "Productivity Warrior",
    description: "Build momentum and keep pushing forward.",
    icon: "⚔️",
    requirement: 1000,
    reward: 200,
    rarity: "Rare",
    color: "purple",
  },
  {
    id: 4,
    title: "Focus King",
    description: "Master the art of deep focus.",
    icon: "👑",
    requirement: 2000,
    reward: 350,
    rarity: "Epic",
    color: "yellow",
  },
  {
    id: 5,
    title: "Unstoppable",
    description: "Nothing can stop your progress.",
    icon: "🔥",
    requirement: 3500,
    reward: 500,
    rarity: "Epic",
    color: "orange",
  },
  {
    id: 6,
    title: "XP Hunter",
    description: "Become a true experience collector.",
    icon: "💎",
    requirement: 5000,
    reward: 750,
    rarity: "Legendary",
    color: "cyan",
  },
  {
    id: 7,
    title: "Elite Achiever",
    description: "Join the highest ranks of productivity.",
    icon: "🏅",
    requirement: 7500,
    reward: 1000,
    rarity: "Legendary",
    color: "pink",
  },
  {
    id: 8,
    title: "FocusFlow Legend",
    description: "Reach the ultimate productivity milestone.",
    icon: "🚀",
    requirement: 10000,
    reward: 1500,
    rarity: "Mythic",
    color: "violet",
  },
];

const themes = {
  emerald:
    "from-emerald-500/20 to-teal-500/5 border-emerald-500/30",
  blue:
    "from-blue-500/20 to-indigo-500/5 border-blue-500/30",
  purple:
    "from-purple-500/20 to-fuchsia-500/5 border-purple-500/30",
  yellow:
    "from-yellow-500/20 to-amber-500/5 border-yellow-500/30",
  orange:
    "from-orange-500/20 to-red-500/5 border-orange-500/30",
  cyan:
    "from-cyan-500/20 to-blue-500/5 border-cyan-500/30",
  pink:
    "from-pink-500/20 to-rose-500/5 border-pink-500/30",
  violet:
    "from-violet-500/20 to-purple-500/5 border-violet-500/30",
};

const rarityStyles = {
  Common: "bg-slate-700 text-slate-200",
  Rare: "bg-blue-500/20 text-blue-300",
  Epic: "bg-purple-500/20 text-purple-300",
  Legendary: "bg-amber-500/20 text-amber-300",
  Mythic: "bg-pink-500/20 text-pink-300",
};

const formatXP = (value) =>
  Number(value || 0).toLocaleString("en-IN");

function readClaimed() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(CLAIMED_KEY) || "[]"
    );

    if (!Array.isArray(saved)) return [];

    return [
      ...new Set(
        saved
          .map(Number)
          .filter((id) =>
            achievements.some(
              (achievement) => achievement.id === id
            )
          )
      ),
    ];
  } catch {
    return [];
  }
}

export default function Achievements() {
  const { xp, addXP } = useXP();

  const [claimed, setClaimed] = useState(readClaimed);
  const [filter, setFilter] = useState("All");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const syncClaimed = () => {
      setClaimed(readClaimed());
    };

    window.addEventListener("storage", syncClaimed);
    window.addEventListener("focus", syncClaimed);

    return () => {
      window.removeEventListener("storage", syncClaimed);
      window.removeEventListener("focus", syncClaimed);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timeout = setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => clearTimeout(timeout);
  }, [toast]);

  const unlockedCount = achievements.filter(
    (achievement) => xp >= achievement.requirement
  ).length;

  const claimedCount = claimed.length;

  const availableCount = achievements.filter(
    (achievement) =>
      xp >= achievement.requirement &&
      !claimed.includes(achievement.id)
  ).length;

  const completionPercentage =
    (unlockedCount / achievements.length) * 100;

  const nextAchievement = achievements.find(
    (achievement) => xp < achievement.requirement
  );

  const nextProgress = nextAchievement
    ? Math.min(
        100,
        (xp / nextAchievement.requirement) * 100
      )
    : 100;

  const totalRewards = achievements
    .filter((achievement) =>
      claimed.includes(achievement.id)
    )
    .reduce(
      (sum, achievement) => sum + achievement.reward,
      0
    );

  const filteredAchievements = useMemo(() => {
    return achievements.filter((achievement) => {
      const unlocked =
        xp >= achievement.requirement;

      const isClaimed =
        claimed.includes(achievement.id);

      if (filter === "Unlocked") {
        return unlocked && !isClaimed;
      }

      if (filter === "Locked") {
        return !unlocked;
      }

      if (filter === "Claimed") {
        return isClaimed;
      }

      return true;
    });
  }, [xp, claimed, filter]);

  const claimReward = (achievement) => {
    const latestClaimed = readClaimed();

    if (
      xp < achievement.requirement ||
      latestClaimed.includes(achievement.id)
    ) {
      setClaimed(latestClaimed);
      return;
    }

    const updatedClaimed = [
      ...latestClaimed,
      achievement.id,
    ];

    try {
      localStorage.setItem(
        CLAIMED_KEY,
        JSON.stringify(updatedClaimed)
      );

      setClaimed(updatedClaimed);

      // XP Context updates Dashboard, Navbar and Sidebar.
      addXP(achievement.reward, "Achievement");

      setToast({
        title: "Achievement Claimed! 🎉",
        message: `${achievement.icon} ${achievement.title} • +${formatXP(
          achievement.reward
        )} XP`,
      });
    } catch {
      setToast({
        title: "Claim Failed",
        message: "Unable to save achievement reward.",
      });
    }
  };

  return (
    <Layout>
      <div className="min-h-screen text-white pb-12">

        {/* HEADER */}
        <div className="mb-8">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-xs font-bold tracking-widest uppercase mb-4">
            FocusFlow Rewards
          </span>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Achievement{" "}
            <span className="bg-gradient-to-r from-yellow-300 via-orange-400 to-pink-500 bg-clip-text text-transparent">
              Center 🏆
            </span>
          </h1>

          <p className="text-slate-400 mt-3">
            Earn XP, unlock badges and celebrate your progress.
          </p>
        </div>

        {/* HERO */}
        <div className="relative overflow-hidden rounded-3xl border border-purple-500/20 bg-gradient-to-br from-slate-900 via-[#17142e] to-slate-950 p-6 sm:p-8 mb-7 shadow-2xl">

          <div className="relative grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-purple-300 text-sm font-bold uppercase tracking-widest">
                Total Experience
              </p>

              <div className="flex items-center gap-4 mt-3">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-600 flex items-center justify-center text-3xl">
                  ⚡
                </div>

                <div>
                  <h2 className="text-4xl sm:text-5xl font-black">
                    {formatXP(xp)}
                  </h2>

                  <p className="text-slate-400 text-sm">
                    Experience Points
                  </p>
                </div>
              </div>

              <div className="mt-7">
                <div className="flex justify-between gap-3 text-sm mb-3">
                  <span className="text-slate-300 font-semibold">
                    {nextAchievement
                      ? `Next: ${nextAchievement.title}`
                      : "All milestones unlocked!"}
                  </span>

                  <span className="text-yellow-400 font-bold">
                    {nextAchievement
                      ? `${formatXP(xp)} / ${formatXP(
                          nextAchievement.requirement
                        )}`
                      : "100%"}
                  </span>
                </div>

                <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 rounded-full transition-all duration-700"
                    style={{
                      width: `${nextProgress}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* STATS */}
            <div className="grid grid-cols-2 gap-3">
              <StatBox
                icon="🏆"
                label="Unlocked"
                value={`${unlockedCount}/${achievements.length}`}
                color="text-yellow-400"
              />

              <StatBox
                icon="🎁"
                label="Ready to Claim"
                value={availableCount}
                color="text-green-400"
              />

              <StatBox
                icon="✅"
                label="Claimed"
                value={claimedCount}
                color="text-blue-400"
              />

              <StatBox
                icon="💎"
                label="Bonus XP Earned"
                value={formatXP(totalRewards)}
                color="text-purple-400"
              />
            </div>
          </div>
        </div>

        {/* COLLECTION PROGRESS */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 mb-8">
          <div className="flex justify-between items-center gap-4 mb-4">
            <div>
              <h3 className="font-bold text-lg">
                Collection Progress
              </h3>

              <p className="text-slate-400 text-sm">
                {unlockedCount} of {achievements.length} badges unlocked
              </p>
            </div>

            <span className="text-2xl font-black text-yellow-400">
              {Math.round(completionPercentage)}%
            </span>
          </div>

          <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-yellow-400 via-orange-500 to-pink-500 rounded-full transition-all duration-700"
              style={{
                width: `${completionPercentage}%`,
              }}
            />
          </div>
        </div>

        {/* FILTERS */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-black">
              Badge Collection
            </h2>

            <p className="text-slate-400 text-sm mt-1">
              Unlock and claim exclusive XP rewards.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {["All", "Unlocked", "Locked", "Claimed"].map(
              (item) => (
                <button
                  type="button"
                  key={item}
                  onClick={() => setFilter(item)}
                  aria-pressed={filter === item}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${
                    filter === item
                      ? "bg-purple-600 text-white"
                      : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {item}
                </button>
              )
            )}
          </div>
        </div>

        {/* ACHIEVEMENT CARDS */}
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredAchievements.map((achievement) => {
            const unlocked =
              xp >= achievement.requirement;

            const isClaimed =
              claimed.includes(achievement.id);

            const progress = Math.min(
              100,
              (xp / achievement.requirement) * 100
            );

            return (
              <div
                key={achievement.id}
                className={`rounded-3xl border bg-gradient-to-br ${
                  themes[achievement.color]
                } p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                  !unlocked ? "opacity-75" : ""
                }`}
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center text-4xl">
                    {unlocked ? achievement.icon : "🔒"}
                  </div>

                  <span
                    className={`text-xs font-bold px-3 py-1 rounded-full ${
                      rarityStyles[achievement.rarity]
                    }`}
                  >
                    {achievement.rarity}
                  </span>
                </div>

                <div className="mt-6">
                  <h3 className="text-xl font-black">
                    {achievement.title}
                  </h3>

                  <p className="text-slate-400 text-sm mt-2 min-h-10">
                    {achievement.description}
                  </p>
                </div>

                <div className="mt-6 flex justify-between text-sm">
                  <span className="text-slate-300">
                    Required XP
                  </span>

                  <span className="font-bold">
                    {formatXP(achievement.requirement)}
                  </span>
                </div>

                <div className="mt-3 h-2 bg-slate-950/70 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-pink-400 rounded-full"
                    style={{
                      width: `${progress}%`,
                    }}
                  />
                </div>

                <div className="flex justify-between mt-3 text-xs">
                  <span className="text-slate-400">
                    {unlocked
                      ? "Milestone reached"
                      : `${Math.round(progress)}% complete`}
                  </span>

                  <span className="font-bold text-yellow-400">
                    +{formatXP(achievement.reward)} XP
                  </span>
                </div>

                <div className="mt-6">
                  {isClaimed ? (
                    <button
                      type="button"
                      disabled
                      className="w-full py-3 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-bold"
                    >
                      ✓ Reward Claimed
                    </button>
                  ) : unlocked ? (
                    <button
                      type="button"
                      onClick={() =>
                        claimReward(achievement)
                      }
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-yellow-400 to-orange-500 text-slate-950 font-black hover:brightness-110"
                    >
                      🎁 Claim +{formatXP(
                        achievement.reward
                      )} XP
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="w-full py-3 rounded-xl bg-slate-800 text-slate-500 font-bold"
                    >
                      🔒 Locked
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {filteredAchievements.length === 0 && (
          <div className="text-center py-16 rounded-3xl border border-slate-800 bg-slate-900/50">
            <div className="text-5xl mb-4">🏆</div>

            <h3 className="text-xl font-bold">
              No achievements here yet
            </h3>

            <p className="text-slate-400 mt-2">
              Keep earning XP to grow your collection.
            </p>
          </div>
        )}

        {/* TOAST */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-4 left-4 sm:left-auto sm:w-80 z-50 rounded-2xl border border-purple-500/40 bg-slate-900 p-5 shadow-2xl"
          >
            <div className="flex justify-between gap-3">
              <div>
                <h4 className="font-black text-yellow-400">
                  {toast.title}
                </h4>

                <p className="text-sm text-slate-300 mt-2">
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

function StatBox({ icon, label, value, color }) {
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
      <div className="text-2xl mb-3">{icon}</div>

      <div className={`text-2xl sm:text-3xl font-black ${color}`}>
        {value}
      </div>

      <p className="text-slate-400 text-xs sm:text-sm mt-1">
        {label}
      </p>
    </div>
  );
}