
import { useState, useEffect } from "react";
import { enable, disable, isEnabled } from "darkreader";
import { Moon, Sun } from "lucide-react";
import {
  SidebarMenuButton,
  useSidebar,
} from "@/Components/ui/sidebar";
import "./themebutton.css";

const themeChangeEvent = "dairus:theme-change";
let mountedThemeButtons = 0;

function SidebarThemeButton({ dark, onClick }) {
  const { isMobile, state } = useSidebar();
  const isCollapsed = !isMobile && state === "collapsed";
  const collapsedButtonStyle = isCollapsed
    ? {
        width: "2.5rem",
        height: "2.5rem",
        marginInline: "auto",
        padding: 0,
        justifyContent: "center",
      }
    : undefined;

  return (
    <SidebarMenuButton
      tooltip={dark ? "Desativar tema escuro" : "Ativar tema escuro"}
      className={
        isCollapsed
          ? "mx-auto size-10 justify-center px-0"
          : "w-full justify-start gap-3 px-4"
      }
      style={collapsedButtonStyle}
      onClick={onClick}
    >
      {dark ? <Sun /> : <Moon />}
      {!isCollapsed && <span>Tema</span>}
    </SidebarMenuButton>
  );
}

export default function ThemeButton({ variant = "navbar" }) {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    mountedThemeButtons += 1;
    if (mountedThemeButtons === 1) {
      document.documentElement.classList.add("dark");
      enable({
        brightness: 100,
        contrast: 90,
        sepia: 0,
      });
    }

    const syncTheme = () => {
      const isDark = isEnabled();
      setDark(isDark);
      document.documentElement.classList.toggle("dark", isDark);
    };

    syncTheme();
    window.addEventListener(themeChangeEvent, syncTheme);
    return () => {
      window.removeEventListener(themeChangeEvent, syncTheme);
      mountedThemeButtons -= 1;
      if (mountedThemeButtons === 0) disable();
    };
  }, []);

  const toggleTheme = () => {
    if (isEnabled()) {
      document.documentElement.classList.remove("dark");
      disable();
    } else {
      document.documentElement.classList.add("dark");
      enable({
        brightness: 100,
        contrast: 90,
        sepia: 0,
      });
    }
    window.dispatchEvent(new Event(themeChangeEvent));
  };

  if (variant === "sidebar") {
    return <SidebarThemeButton dark={dark} onClick={toggleTheme} />;
  }

  return (
    <button type="button" onClick={toggleTheme} className="themeButton">
      {dark ? "☀️" : "🌙"}
    </button>
  );
}
