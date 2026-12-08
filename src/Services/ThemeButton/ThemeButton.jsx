
import { useState, useEffect } from "react";
import { auto, enable, disable, isEnabled } from "darkreader";
import './themebutton.css'
import SpecularButton from '../../MotionBits/SpecularButton';
export default function ThemeButton() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    auto({
      brightness: 100,
      contrast: 90,
      sepia: 0,
    });

    const checkTheme = () => setDark(isEnabled());

    checkTheme();
    document.documentElement.classList.toggle("dark", isEnabled());
    return () => disable();
  }, []);

  const toggleTheme = () => {
    if (dark) {
        document.documentElement.classList.remove("dark");
      disable();
      setDark(false);
    } else {
        document.documentElement.classList.add("dark");
      enable({
        brightness: 100,
        contrast: 90,
        sepia: 0,
      });
      setDark(true);
    }
  };

  return (
    <SpecularButton size="sm" onClick={toggleTheme} className="themeButton" style={{ padding: 0 }}>
      {dark ? "☀️" : "🌙"}
    </SpecularButton>
  );
}
