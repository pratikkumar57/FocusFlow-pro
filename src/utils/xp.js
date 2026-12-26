const XP_KEY = "focusflow_xp";
const HISTORY_KEY = "focusflow_xp_history";

export const getXP = () => {
  try {
    const savedXP = Number(localStorage.getItem(XP_KEY));

    return Number.isFinite(savedXP) && savedXP >= 0
      ? Math.floor(savedXP)
      : 0;
  } catch {
    return 0;
  }
};

export const getXPHistory = () => {
  try {
    const saved = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || "[]"
    );

    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

export const addXP = (amount, source = "Activity") => {
  const numericAmount = Number(amount);

  if (
    !Number.isInteger(numericAmount) ||
    numericAmount <= 0
  ) {
    console.warn("Invalid XP amount:", amount);
    return getXP();
  }

  const currentXP = getXP();
  const newXP = currentXP + numericAmount;

  const transaction = {
    id: `${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}`,
    amount: numericAmount,
    source,
    timestamp: new Date().toISOString(),
    totalXP: newXP,
  };

  try {
    const history = getXPHistory();

    localStorage.setItem(
      HISTORY_KEY,
      JSON.stringify([...history, transaction])
    );

    localStorage.setItem(
      XP_KEY,
      String(newXP)
    );

    window.dispatchEvent(
      new CustomEvent("focusflow:xp-updated", {
        detail: {
          xp: newXP,
          amount: numericAmount,
          source,
        },
      })
    );

    return newXP;
  } catch (error) {
    console.error("Failed to save XP transaction:", error);
    throw error;
  }
};