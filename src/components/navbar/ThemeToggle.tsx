"use client";
import { FiSun, FiMoon } from "@/components/icons/wyz-icons";
import { useTheme } from "@/components/ThemeProvider";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggle } = useTheme();
  return (
    <button onClick={toggle} aria-label="Toggle dark mode"
      className={`w-11 h-11 flex items-center justify-center rounded-full border transition-all text-lg ${className || "border-white/30 text-white hover:bg-white/10"}`}>
      {theme === "dark" ? <FiSun className="w-4 h-4" /> : <FiMoon className="w-4 h-4" />}
    </button>
  );
}
