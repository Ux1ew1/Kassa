import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { GlassCard } from "./liquid-glass/glass-card";
import "./BottomBar.css";

const storageKey = "kassa.bottomGlass.v1";
const defaults = { enabled: true, tint: 40, blur: 2, refraction: 0.4, light: 0.8 };
const previous = { tint: 72, blur: 6, refraction: 1, light: 0 };
const sliders = [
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

function GlassDebug({ trigger, lite, enabled, toggle, settings, update, close, original, setOriginal }) {
  const [ready, setReady] = useState(false);
  const closeButton = useRef(null);

  useEffect(() => {
    const bar = trigger.current.closest(".bottom");
    const refresh = () => setReady(bar.hasAttribute("data-glass-ready"));
    const observer = new MutationObserver(refresh);
    observer.observe(bar, { attributes: true, attributeFilter: ["data-glass-ready"] });
    refresh();

    return () => observer.disconnect();
  }, [lite, enabled, trigger]);

  useEffect(() => { closeButton.current.focus({ preventScroll: true }); }, []);

  return createPortal(
    <section className="glass-debug" id="glass-debug" aria-label="Отладка стекла"
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}>
      <header>
        <div>
          <strong>Стекло нижней панели</strong>
          <div role="status">{lite ? "Облегчённый режим" : !enabled ? "Стекло выключено" : ready ? "WebGL 2 · активен" : "CSS · без преломления"}</div>
        </div>
        <button ref={closeButton} onClick={close} aria-label="Закрыть отладку">✕</button>
      </header>
      <label className="glass-debug-toggle">
        Эффект стекла
        <input type="checkbox" role="switch" checked={enabled && !lite} disabled={lite} onChange={toggle} />
      </label>
      {lite ? <p>В секретном меню выключите «Упрощённое стекло».</p> : enabled && <>
        {sliders.map(([key, label, max, step, unit]) => (
          <label key={key}>
            {label}
            <input type="range" min="0" max={max} step={step}
              disabled={original || (!ready && (key === "refraction" || key === "light"))}
              value={settings[key]} aria-label={label}
              onChange={(event) => update({ ...settings, [key]: event.target.valueAsNumber })} />
            <span>{settings[key]}{unit}</span>
          </label>
        ))}
        <footer>
          <button onClick={() => setOriginal(!original)}>{original ? "Мои настройки" : "Как раньше"}</button>
          <button onClick={() => { setOriginal(false); update(defaults); }}>Сбросить</button>
        </footer>
      </>}
    </section>, document.body,
  );
}

function BottomBar({ activeCheck, onComplete, onAmount, lite, completing = false }) {
  const [open, setOpen] = useState(false);
  const [original, setOriginal] = useState(false);
  const [settings, setSettings] = useState(readSettings);
  const trigger = useRef(null);
  const update = (next) => {
    setSettings(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Session only. */ }
  };
  const close = () => {
    setOriginal(false);
    setOpen(false);
    trigger.current.focus({ preventScroll: true });
  };
  const glassOn = settings.enabled && !lite;
  const toggle = () => {
    setOriginal(false);
    update({ ...settings, enabled: !settings.enabled });
  };
  const Bar = !glassOn ? "div" : GlassCard;
  const glassProps = !glassOn ? {} : original ? { tint: 0.72, blur: 6 } : {
    tint: settings.tint / 100,
    blur: settings.blur,
    optics: {
      bendDepth: 0.95, bendCurve: 3, refraction: settings.refraction,
      light: settings.light, cursorLight: true, borderAlpha: 0.65, borderColor: "#fff",
    },
  };

  const sentinelRef = useRef(null);
  const [isStuck, setIsStuck] = useState(false);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsStuck(entry.isIntersecting);
      },
      { root: null, threshold: 1 },
    );

    observer.observe(sentinel);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <>
      <Bar className={isStuck && !glassOn ? "bottom bottom--stuck" : "bottom"} {...glassProps}>
        <button
          className="done-button"
          onClick={onComplete}
          disabled={completing}
          aria-busy={completing}
          aria-label="Завершить чек"
        >
          ✓
        </button>
        <button className="price" ref={trigger} title="Отладка стекла"
          aria-expanded={open} aria-controls={open ? "glass-debug" : undefined}
          onClick={() => open ? close() : setOpen(true)}>
          Цена: {activeCheck?.price || 0} руб.
        </button>
        <span className="amount">Сдача: {activeCheck?.change || 0} руб.</span>
        <button
          className="amountButton"
          onClick={onAmount}
          aria-label="Ввести сумму"
        >
          <svg
            fill="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M8 21h2v-3h6v-2h-6v-2h4.5c2.757 0 5-2.243 5-5s-2.243-5-5-5H9a1 1 0 0 0-1 1v7H5v2h3v2H5v2h3v3zm2-15h4.5c1.654 0 3 1.346 3 3s-1.346 3-3 3H10V6z" />
          </svg>
        </button>
      </Bar>
      <div className="bottom-sentinel" ref={sentinelRef} aria-hidden="true" />
      {open && <GlassDebug enabled={settings.enabled} toggle={toggle} trigger={trigger} lite={lite} close={close} update={update}
        original={original} setOriginal={setOriginal} settings={original ? previous : settings} />}
    </>
  );
}

export default BottomBar;
