import { useEffect, useRef, useState } from "react";
import Layout from "../components/Layout";

import {
  Settings as SettingsIcon,
  UserRound,
  Mail,
  Save,
  Bell,
  Palette,
  Target,
  Download,
  Upload,
  Trash2,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  X,
  Database,
  Clock3,
  Info,
} from "lucide-react";

const SETTINGS_KEY = "focusflow_settings";

const DEFAULT_SETTINGS = {
  name: "",
  email: "",
  theme: "dark",
  notifications: true,
  dailyGoal: 120,
};

function readSettings() {
  try {
    const saved = JSON.parse(
      localStorage.getItem(SETTINGS_KEY) || "{}"
    );

    if (!saved || typeof saved !== "object") {
      return DEFAULT_SETTINGS;
    }

    return {
      ...DEFAULT_SETTINGS,
      ...saved,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function getFocusFlowKeys() {
  return Object.keys(localStorage).filter((key) =>
    key.startsWith("focusflow_")
  );
}

export default function Settings() {
  const [settings, setSettings] = useState(readSettings);
  const [savedSettings, setSavedSettings] = useState(readSettings);

  const [toast, setToast] = useState(null);
  const [showResetConfirm, setShowResetConfirm] =
    useState(false);

  const fileInputRef = useRef(null);

  const hasChanges =
    JSON.stringify(settings) !==
    JSON.stringify(savedSettings);

  useEffect(() => {
    if (!toast) return;

    const timeout = setTimeout(() => {
      setToast(null);
    }, 3500);

    return () => clearTimeout(timeout);
  }, [toast]);

  const updateSetting = (key, value) => {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
  };

  const saveSettings = (event) => {
    event.preventDefault();

    const name = String(settings.name || "").trim();
    const email = String(settings.email || "").trim();

    if (!name) {
      setToast({
        title: "Name Required",
        message: "Please enter your name.",
      });
      return;
    }

    if (
      email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ) {
      setToast({
        title: "Invalid Email",
        message: "Please enter a valid email address.",
      });
      return;
    }

    const dailyGoal = Number(settings.dailyGoal);

    if (
      !Number.isInteger(dailyGoal) ||
      dailyGoal < 15 ||
      dailyGoal > 1440
    ) {
      setToast({
        title: "Invalid Daily Goal",
        message: "Choose between 15 and 1440 minutes.",
      });
      return;
    }

    const updated = {
      ...settings,
      name,
      email,
      dailyGoal,
    };

    try {
      localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify(updated)
      );

      setSettings(updated);
      setSavedSettings(updated);

      window.dispatchEvent(
        new Event("focusflow:settings-updated")
      );

      setToast({
        title: "Settings Saved! ✅",
        message: "Your preferences have been updated.",
      });
    } catch {
      setToast({
        title: "Save Failed",
        message: "Unable to save settings in this browser.",
      });
    }
  };

  const exportData = () => {
    try {
      const backup = {
        app: "FocusFlow Pro",
        version: 1,
        exportedAt: new Date().toISOString(),
        data: {},
      };

      getFocusFlowKeys().forEach((key) => {
        backup.data[key] = localStorage.getItem(key);
      });

      const blob = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `focusflow-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      setToast({
        title: "Backup Created!",
        message: "Your FocusFlow data has been exported.",
      });
    } catch {
      setToast({
        title: "Backup Failed",
        message: "Unable to export your data.",
      });
    }
  };

  const importData = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      if (file.size > 5 * 1024 * 1024) {
        throw new Error("Backup file is too large.");
      }

      const text = await file.text();
      const backup = JSON.parse(text);

      if (
        backup.app !== "FocusFlow Pro" ||
        !backup.data ||
        typeof backup.data !== "object" ||
        Array.isArray(backup.data)
      ) {
        throw new Error("Invalid FocusFlow backup.");
      }

      const entries = Object.entries(backup.data);

      if (
        entries.some(
          ([key, value]) =>
            !key.startsWith("focusflow_") ||
            typeof value !== "string"
        )
      ) {
        throw new Error("Backup contains invalid data.");
      }

      const confirmed = window.confirm(
        "Restore this backup? Existing FocusFlow data may be replaced. Export your current data first."
      );

      if (!confirmed) return;

      // Snapshot existing values for rollback.
      const previousData = {};

      getFocusFlowKeys().forEach((key) => {
        previousData[key] = localStorage.getItem(key);
      });

      try {
        entries.forEach(([key, value]) => {
          localStorage.setItem(key, value);
        });
      } catch (error) {
        getFocusFlowKeys().forEach((key) => {
          localStorage.removeItem(key);
        });

        Object.entries(previousData).forEach(
          ([key, value]) => {
            localStorage.setItem(key, value);
          }
        );

        throw error;
      }

      setToast({
        title: "Backup Restored!",
        message: "Reloading FocusFlow with restored data.",
      });

      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch (error) {
      setToast({
        title: "Restore Failed",
        message:
          error.message || "Unable to import backup.",
      });
    } finally {
      event.target.value = "";
    }
  };

  const resetData = () => {
    try {
      getFocusFlowKeys().forEach((key) => {
        localStorage.removeItem(key);
      });

      setSettings(DEFAULT_SETTINGS);
      setSavedSettings(DEFAULT_SETTINGS);
      setShowResetConfirm(false);

      setToast({
        title: "FocusFlow Data Reset",
        message: "All FocusFlow data has been removed.",
      });

      setTimeout(() => {
        window.location.reload();
      }, 800);
    } catch {
      setToast({
        title: "Reset Failed",
        message: "Unable to clear FocusFlow data.",
      });
    }
  };

  return (
    <Layout>
      <div className="min-h-screen pb-12 text-white">

        {/* HEADER */}
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-xs font-bold uppercase tracking-widest mb-4">
            <Sparkles size={14} />
            FocusFlow Preferences
          </span>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            Account{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent">
              Settings
            </span>{" "}
            ⚙️
          </h1>

          <p className="text-slate-400 mt-3">
            Personalize your workspace, manage your
            preferences, and keep your productivity data safe.
          </p>
        </div>

        {/* HERO */}
        <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-[#21163d] via-slate-900 to-slate-950 p-6 sm:p-8 mb-8">
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-violet-500/10 blur-3xl rounded-full pointer-events-none" />

          <div className="relative flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-violet-500 to-fuchsia-600 flex items-center justify-center text-3xl font-black shadow-lg shadow-violet-500/20">
              {settings.name?.trim()?.[0]?.toUpperCase() || "P"}
            </div>

            <div>
              <p className="text-violet-300 text-xs font-bold uppercase tracking-widest">
                Your Workspace
              </p>

              <h2 className="text-2xl sm:text-3xl font-black mt-2">
                {settings.name || "Pratik Kumar"}
              </h2>

              <p className="text-slate-400 mt-2">
                {settings.email || "No email added"}
              </p>
            </div>

            <div className="sm:ml-auto">
              <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-bold">
                <CheckCircle2 size={17} />
                Local Profile
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={saveSettings}>
          <div className="grid lg:grid-cols-2 gap-6 mb-7">

            {/* PROFILE */}
            <SectionCard
              icon={UserRound}
              title="Personal Information"
              subtitle="Manage your FocusFlow profile."
            >
              <div className="space-y-5">
                <div>
                  <label
                    htmlFor="settings-name"
                    className="block text-sm font-semibold text-slate-300 mb-2"
                  >
                    Full Name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <input
                      id="settings-name"
                      type="text"
                      maxLength={80}
                      value={settings.name}
                      onChange={(e) =>
                        updateSetting("name", e.target.value)
                      }
                      placeholder="Enter your name"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3.5 pl-11 pr-4 outline-none focus:border-violet-500"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="settings-email"
                    className="block text-sm font-semibold text-slate-300 mb-2"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                    />

                    <input
                      id="settings-email"
                      type="email"
                      value={settings.email}
                      onChange={(e) =>
                        updateSetting("email", e.target.value)
                      }
                      placeholder="yourname@example.com"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3.5 pl-11 pr-4 outline-none focus:border-violet-500"
                    />
                  </div>
                </div>
              </div>
            </SectionCard>

            {/* PREFERENCES */}
            <SectionCard
              icon={Palette}
              title="Appearance & Preferences"
              subtitle="Customize your productivity experience."
            >
              <div className="space-y-6">
                <div>
                  <label
                    htmlFor="settings-theme"
                    className="block text-sm font-semibold text-slate-300 mb-2"
                  >
                    Theme Preference
                  </label>

                  <select
                    id="settings-theme"
                    value={settings.theme}
                    onChange={(e) =>
                      updateSetting("theme", e.target.value)
                    }
                    className="w-full p-3.5 bg-slate-800 border border-slate-700 rounded-xl outline-none focus:border-violet-500"
                  >
                    <option value="dark">Dark Mode</option>
                    <option value="light">Light Mode</option>
                    <option value="system">System Default</option>
                  </select>

                  <p className="text-xs text-slate-500 mt-2">
                    Theme preference is saved. App-wide theme
                    switching requires Layout integration.
                  </p>
                </div>

                <div className="flex items-center justify-between gap-4 rounded-2xl bg-slate-800/60 p-4">
                  <div className="flex items-center gap-3">
                    <Bell
                      size={21}
                      className="text-violet-400"
                    />

                    <div>
                      <p className="font-bold text-sm">
                        Notifications
                      </p>

                      <p className="text-slate-500 text-xs mt-1">
                        Save notification preference
                      </p>
                    </div>
                  </div>

                  <input
                    type="checkbox"
                    aria-label="Enable notifications"
                    checked={Boolean(settings.notifications)}
                    onChange={(e) =>
                      updateSetting(
                        "notifications",
                        e.target.checked
                      )
                    }
                    className="w-5 h-5 accent-violet-500 cursor-pointer"
                  />
                </div>
              </div>
            </SectionCard>

            {/* PRODUCTIVITY */}
            <SectionCard
              icon={Target}
              title="Productivity Goals"
              subtitle="Set your preferred daily focus target."
            >
              <div>
                <label
                  htmlFor="settings-goal"
                  className="block text-sm font-semibold text-slate-300 mb-2"
                >
                  Daily Focus Goal (minutes)
                </label>

                <div className="relative">
                  <Clock3
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    id="settings-goal"
                    type="number"
                    min="15"
                    max="1440"
                    step="1"
                    value={settings.dailyGoal}
                    onChange={(e) =>
                      updateSetting(
                        "dailyGoal",
                        e.target.value
                      )
                    }
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl py-3.5 pl-11 pr-4 outline-none focus:border-violet-500"
                  />
                </div>

                <p className="text-slate-500 text-xs mt-3">
                  Your goal will be available for future
                  daily analytics integration.
                </p>
              </div>
            </SectionCard>

            {/* DATA MANAGEMENT */}
            <SectionCard
              icon={Database}
              title="Data Management"
              subtitle="Backup and restore your progress."
            >
              <div className="space-y-4">
                <div className="rounded-2xl bg-cyan-500/5 border border-cyan-500/20 p-4">
                  <div className="flex items-start gap-3">
                    <Info
                      size={20}
                      className="text-cyan-400 shrink-0"
                    />

                    <p className="text-sm text-slate-300">
                      Your productivity data is stored
                      locally in this browser. Export a backup
                      before clearing browser data.
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={exportData}
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-violet-600 hover:bg-violet-500 font-bold"
                  >
                    <Download size={18} />
                    Export Backup
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      fileInputRef.current?.click()
                    }
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 font-bold"
                  >
                    <Upload size={18} />
                    Import Backup
                  </button>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json,application/json"
                  onChange={importData}
                  className="hidden"
                  aria-label="Select FocusFlow backup file"
                />
              </div>
            </SectionCard>
          </div>

          {/* SAVE */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 mb-7">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-lg font-black">
                  Save Your Preferences
                </h3>

                <p className="text-slate-400 text-sm mt-1">
                  {hasChanges
                    ? "You have unsaved changes."
                    : "Your settings are up to date."}
                </p>
              </div>

              <button
                type="submit"
                className="flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:brightness-110 font-black"
              >
                <Save size={19} />
                Save Settings
              </button>
            </div>
          </div>
        </form>

        {/* DANGER ZONE */}
        <div className="rounded-3xl border border-rose-500/30 bg-rose-500/5 p-6 sm:p-7">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 shrink-0 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center">
                <ShieldAlert size={25} />
              </div>

              <div>
                <h3 className="text-xl font-black text-rose-300">
                  Danger Zone
                </h3>

                <p className="text-slate-400 text-sm mt-2 max-w-lg">
                  Resetting removes saved FocusFlow tasks,
                  habits, skills, XP, achievements, settings,
                  and session data from this browser.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowResetConfirm(true)}
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 font-bold shrink-0"
            >
              <Trash2 size={18} />
              Reset All Data
            </button>
          </div>
        </div>

        {/* RESET CONFIRMATION */}
        {showResetConfirm && (
          <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="reset-dialog-title"
              className="w-full max-w-md rounded-3xl bg-slate-900 border border-rose-500/30 p-7 shadow-2xl"
            >
              <div className="w-14 h-14 rounded-2xl bg-rose-500/15 text-rose-400 flex items-center justify-center mb-5">
                <ShieldAlert size={29} />
              </div>

              <h3
                id="reset-dialog-title"
                className="text-2xl font-black"
              >
                Reset FocusFlow Data?
              </h3>

              <p className="text-slate-400 mt-3">
                This action will permanently remove your
                locally saved FocusFlow progress. Export
                a backup first if you want to keep it.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 mt-7">
                <button
                  type="button"
                  onClick={() =>
                    setShowResetConfirm(false)
                  }
                  className="flex-1 px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 font-bold"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={resetData}
                  className="flex-1 px-5 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 font-bold"
                >
                  Yes, Reset Data
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FOOTER */}
        <p className="text-center text-slate-500 text-sm mt-10">
          ✨ FocusFlow Pro • Your productivity, your control.
        </p>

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
                onClick={() => setToast(null)}
                aria-label="Dismiss notification"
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

function SectionCard({
  icon: Icon,
  title,
  subtitle,
  children,
}) {
  return (
    <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6 hover:border-violet-500/30 transition-colors">
      <div className="flex items-center gap-3 mb-7">
        <div className="w-12 h-12 rounded-2xl bg-violet-500/10 text-violet-400 flex items-center justify-center">
          <Icon size={23} />
        </div>

        <div>
          <h3 className="text-xl font-black">
            {title}
          </h3>

          <p className="text-slate-400 text-sm mt-1">
            {subtitle}
          </p>
        </div>
      </div>

      {children}
    </div>
  );
}