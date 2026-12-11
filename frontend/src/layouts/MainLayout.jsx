import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { LogOut, Menu, TrainFront, X } from "lucide-react";
import { ThemeToggle } from "../components/UI.jsx";
import { useAppStore } from "../store/useAppStore.js";
export default function MainLayout() {
  const user = useAppStore((state) => state.user);
  const logout = useAppStore((state) => state.logout);
  const siteSettings = useAppStore((state) => state.siteSettings);
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);
  useEffect(() => {
    document.title = siteSettings.seoTitle || siteSettings.siteName;
    let meta = document.querySelector("meta[name=description]");
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = siteSettings.seoDescription || "";
    document.documentElement.style.setProperty("--site-accent", siteSettings.primaryColor || "#C9432D");
  }, [siteSettings]);
  function leave() { logout(); navigate("/"); }
  return <div className="app-shell"><a className="skip-link" href="#main-content">Lewati ke konten utama</a><header className="topbar">
    <Link to="/" className="brand"><span className="brand-mark"><TrainFront size={19}/></span><span>{siteSettings.logoText}<b>{siteSettings.siteName.toUpperCase()}</b></span></Link>
    <button type="button" className="mobile-nav-toggle" aria-controls="main-navigation" aria-expanded={mobileOpen} aria-label={mobileOpen ? "Tutup navigasi" : "Buka navigasi"} onClick={() => setMobileOpen((open) => !open)}>{mobileOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}<span>{mobileOpen ? "Tutup" : "Menu"}</span></button>
    <nav id="main-navigation" className={mobileOpen ? "mobile-open" : ""} aria-label="Navigasi utama" onClick={(event) => { if (event.target.closest("a")) setMobileOpen(false); }}>{user ? <><NavLink to="/dashboard">Peta perjalanan</NavLink><NavLink to="/materi">Daftar materi</NavLink><NavLink to="/profil">Kartu penumpang</NavLink></> : <><a href="/#jadwal">Jadwal kereta</a><Link to="/login">Masuk</Link><Link to="/register">Daftar</Link></>}</nav>
    <ThemeToggle/>{user && <button className="header-account" onClick={leave} aria-label="Keluar"><LogOut size={15}/><span>Keluar</span></button>}
  </header>
  {siteSettings.announcement && <div className="site-announcement" role="status">{siteSettings.announcement}</div>}
  {siteSettings.maintenance && user?.role !== "admin" ? <main id="main-content" className="maintenance-screen" tabIndex={-1}><span className="eyebrow">STASIUN SEDANG DIRAPIKAN</span><h1>Kami segera kembali.</h1><p>Perjalanan belajar sedang dalam pemeliharaan.</p></main> : <main id="main-content" key={location.pathname} tabIndex={-1}><Outlet/></main>}
  <footer className="footer"><span>{siteSettings.siteName} · 日本語駅</span><span>Belajar satu stasiun setiap hari.</span><span>東京発 · 2026</span></footer></div>;
}
