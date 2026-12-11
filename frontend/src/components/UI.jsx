import { useEffect, useId, useRef, useState } from "react";
import { Moon, Sun, X } from "lucide-react";
export function Button({ children, variant = "primary", className = "", type = "button", ...props }) {
  return <button type={type} className={"btn btn-" + variant + " " + className} {...props}>{children}</button>;
}
export function RouteBadge({ route = "MIDORI" }) {
  const colors = { MIDORI: "green", AO: "blue", AKAI: "red", KIIRO: "amber" };
  return <span className={"route-badge route-" + (colors[route] || "green")}><i aria-hidden="true" />{route}</span>;
}
export function TicketCard({ code, title, subtitle, route = "MIDORI", status = "boarding", stamp }) {
  return <article className="ticket"><div className="ticket-main"><div className="ticket-meta"><RouteBadge route={route} /><span className="mono">{code}</span></div><h3>{title}</h3><p>{subtitle}</p><div className="ticket-bottom"><span className="eyebrow">STATUS PERJALANAN</span><strong>{status === "done" ? "TIBA" : "SIAP BERANGKAT"}</strong></div></div><div className="ticket-stub"><span className="vertical-label">EKISHA · JAPANESE LINE</span>{stamp && <span className="hanko" aria-label={"Stempel " + stamp}>{stamp}</span>}</div></article>;
}
export function StationName({ code = "N-01", title, japanese, children }) {
  return <div className="station-sign"><span className="station-code">{code}</span><div><h2>{title}</h2><span lang="ja">{japanese}</span></div>{children && <span className="station-extra">{children}</span>}</div>;
}
export function TextInput({ label, hint, id, ...props }) {
  const generatedId = useId(); const inputId = id || generatedId; const hintId = hint ? inputId + "-hint" : undefined;
  return <label className="field" htmlFor={inputId}><span>{label}</span><input id={inputId} aria-describedby={hintId} {...props} />{hint && <small id={hintId}>{hint}</small>}</label>;
}
export function Modal({ open, onClose, title, children }) {
  const titleId = useId(); const dialogRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const dialog = dialogRef.current;
    const focusable = () => [...dialog.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')];
    dialog.querySelector("button")?.focus();
    function onKeyDown(event) {
      if (event.key === "Escape") { event.preventDefault(); onClose?.(); }
      if (event.key === "Tab") {
        const controls = focusable(); if (!controls.length) { event.preventDefault(); return; }
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); previouslyFocused?.focus?.(); };
  }, [open, onClose]);
  if (!open) return null;
  return <div className="modal-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.(); }}><section ref={dialogRef} className="modal" role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1}>
    <button type="button" className="icon-button modal-close" aria-label="Tutup dialog" onClick={onClose}><X size={18} /></button><span className="eyebrow">PENGUMUMAN STASIUN</span><h2 id={titleId}>{title}</h2>{children}
  </section></div>;
}
export function Toast({ children, onClose }) {
  return <div className="toast" role="status" aria-live="polite"><span className="toast-dot" aria-hidden="true" />{children}<button type="button" aria-label="Tutup notifikasi" onClick={onClose}><X size={15} /></button></div>;
}
export function TrainProgress({ value = 42 }) {
  const progress = Math.max(0, Math.min(100, Number(value) || 0));
  return <div className="train-progress" role="progressbar" aria-label="Progres perjalanan" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-valuetext={progress + "% selesai"}><div className="rail-line"><span className="rail-complete" style={{ width: progress + "%" }} /><span className="train" style={{ left: progress + "%" }} aria-hidden="true">🚃</span></div><div className="progress-labels" aria-hidden="true"><span>新宿 · MULAI</span><strong>{progress}%</strong><span>京都 · TUJUAN</span></div></div>;
}
export function ThemeToggle() {
  const [dark, setDark] = useState(() => { try { return localStorage.getItem("ekisha-theme-mode") === "dark"; } catch { return false; } });
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);
  function toggle() { const next = !dark; document.documentElement.classList.toggle("dark", next); try { localStorage.setItem("ekisha-theme-mode", next ? "dark" : "light"); } catch {} setDark(next); }
  return <button type="button" className="theme-toggle" onClick={toggle} aria-pressed={dark} aria-label={dark ? "Aktifkan tema siang" : "Aktifkan tema kereta malam"} title={dark ? "Tema siang" : "Kereta malam"}>{dark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}<span>{dark ? "KERETA MALAM" : "MODE SIANG"}</span></button>;
}
export function DemoModal({ open, onClose }) {
  return <Modal open={open} onClose={onClose} title="Kereta materi siap berangkat"><p>Peron 2 · Tata bahasa dasar. Siapkan tiket belajarmu dan mulai perjalanan.</p><Button onClick={onClose}>Mengerti</Button></Modal>;
}
