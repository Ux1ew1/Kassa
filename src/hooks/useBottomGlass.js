import { useEffect, useState } from "react";

const storageKey = "kassa.bottomGlass.v1";
export const defaults = { enabled: true, tint: 40, blur: 2, refraction: 0.4, light: 0.8 };
export const sliders = [
  ["tint", "Тонировка", 100, 1, "%"],
  ["blur", "Размытие", 12, 0.5, " px"],
  ["refraction", "Преломление", 3, 0.1, "×"],
  ["light", "Блики", 3, 0.1, "×"],
];

function readSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (sliders.every(([key, , max]) =>
      Number.isFinite(saved?.[key]) && saved[key] >= 0 && saved[key] <= max
    )) return { ...saved, enabled: saved.enabled !== false };
  } catch { /* Storage may be disabled. */ }
  return defaults;
}

export function useBottomGlass() {
  const [settings, setSettings] = useState(readSettings);

  useEffect(() => {
    const sync = (event) => {
      if (event.key === storageKey || event.key === null) setSettings(readSettings());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  function update(next) {
    setSettings(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Session only. */ }
  }

  return [settings, update];
}
