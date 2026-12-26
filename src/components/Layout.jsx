import { useState } from "react";
import Sidebar from "./Sidebar";

import {
  Menu,
  X,
  Sparkles,
} from "lucide-react";

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* MOBILE HEADER */}
      <header className="lg:hidden sticky top-0 z-40 flex items-center justify-between px-4 py-4 bg-slate-950/90 backdrop-blur-xl border-b border-slate-800">

        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center">
            <Sparkles size={19} />
          </div>

          <span className="font-black text-lg">
            FocusFlow
            <span className="text-violet-400"> Pro</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={
            sidebarOpen
              ? "Close navigation"
              : "Open navigation"
          }
          aria-expanded={sidebarOpen}
          className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 transition-colors"
        >
          {sidebarOpen ? (
            <X size={22} />
          ) : (
            <Menu size={22} />
          )}
        </button>
      </header>

      <div className="flex min-h-screen">

        {/* DESKTOP SIDEBAR */}
        <aside className="hidden lg:block shrink-0">
          <Sidebar />
        </aside>

        {/* MOBILE SIDEBAR */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">

            {/* OVERLAY */}
            <button
              type="button"
              aria-label="Close navigation overlay"
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />

            {/* SIDEBAR DRAWER */}
            <div className="relative w-72 max-w-[85vw] h-full bg-slate-950 shadow-2xl border-r border-slate-800 overflow-y-auto">

              <div className="flex justify-end p-3 border-b border-slate-800">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close navigation"
                  className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800"
                >
                  <X size={20} />
                </button>
              </div>

              <div
                onClick={() => setSidebarOpen(false)}
              >
                <Sidebar />
              </div>
            </div>
          </div>
        )}

        {/* MAIN CONTENT */}
        <main className="flex-1 min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8 xl:px-10">

          <div className="max-w-7xl mx-auto ff-page-enter">
            {children}
          </div>

        </main>
      </div>
    </div>
  );
}