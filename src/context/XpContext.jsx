import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";

import {
  addXP as addXPToStorage,
  getXP,
  getXPHistory,
} from "../utils/xp";

const XpContext = createContext(null);

function calculateLevel(xp) {
  return Math.floor(Math.sqrt(xp / 100)) + 1;
}

function calculateLevelTitle(level) {
  if (level >= 10) return "Legend";
  if (level >= 7) return "Master";
  if (level >= 5) return "Expert";
  if (level >= 3) return "Focused";
  if (level >= 2) return "Learner";

  return "Beginner";
}

export function XpProvider({ children }) {
  const [xp, setXp] = useState(getXP);

  const [xpHistory, setXpHistory] = useState(
    getXPHistory
  );

  const syncXP = useCallback(() => {
    setXp(getXP());
    setXpHistory(getXPHistory());
  }, []);

  useEffect(() => {
    window.addEventListener("storage", syncXP);
    window.addEventListener("focus", syncXP);

    window.addEventListener(
      "focusflow:xp-updated",
      syncXP
    );

    const handleVisibility = () => {
      if (!document.hidden) syncXP();
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      window.removeEventListener("storage", syncXP);
      window.removeEventListener("focus", syncXP);

      window.removeEventListener(
        "focusflow:xp-updated",
        syncXP
      );

      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [syncXP]);

  const addXP = useCallback(
    (amount, source = "Activity") => {
      try {
        const updatedXP = addXPToStorage(amount, source);

        setXp(updatedXP);
        setXpHistory(getXPHistory());

        return updatedXP;
      } catch (error) {
        console.error("XP update failed:", error);
        return getXP();
      }
    },
    []
  );

  const level = calculateLevel(xp);

  const levelTitle = calculateLevelTitle(level);

  const currentLevelXP =
    100 * Math.pow(level - 1, 2);

  const nextLevelXP =
    100 * Math.pow(level, 2);

  const levelProgress = Math.min(
    100,
    Math.max(
      0,
      ((xp - currentLevelXP) /
        (nextLevelXP - currentLevelXP)) *
        100
    )
  );

  return (
    <XpContext.Provider
      value={{
        xp,
        xpHistory,
        level,
        levelTitle,
        levelProgress,
        currentLevelXP,
        nextLevelXP,
        addXP,
        syncXP,
      }}
    >
      {children}
    </XpContext.Provider>
  );
}

export function useXP() {
  const context = useContext(XpContext);

  if (!context) {
    throw new Error(
      "useXP must be used inside XpProvider"
    );
  }

  return context;
}
