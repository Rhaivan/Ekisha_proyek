import { NavLink, Outlet } from "react-router-dom";
import { Activity, BookOpen, Gamepad2, LayoutDashboard, ScrollText, Settings, Shield, TrainFront, Users } from "lucide-react";
import { ThemeToggle } from "../components/UI.jsx";
export default function AdminLayout() {
  return <div className="admin-shell"><a className="skip-link" href="#admin-content">Lewati ke konten admin</a><aside className="admin-sidebar">
    <NavLink to="/admin" className="brand"><span className="brand-mark"><TrainFront size={19} /></span><span>駅舎 <b>EKISHA</b></span></NavLink>
    <p className="eyebrow">RUANG KONDEKTUR</p><nav aria-label="Menu admin">
      <NavLink end to="/admin" className={({isActive})=>"admin-link "+(isActive?"active":"")}><LayoutDashboard size={17}/>Ringkasan</NavLink>
      <NavLink to="/admin/users" className={({isActive})=>"admin-link "+(isActive?"active":"")}><Users size={17}/>Penumpang</NavLink>
      <NavLink to="/admin/content" className={({isActive})=>"admin-link "+(isActive?"active":"")}><BookOpen size={17}/>Materi & jalur</NavLink>
      <NavLink to="/admin/assessment" className={({isActive})=>"admin-link "+(isActive?"active":"")}><Gamepad2 size={17}/>Kuis & permainan</NavLink>
      <NavLink to="/admin/gamification" className={({isActive})=>"admin-link "+(isActive?"active":"")}><Shield size={17}/>Gamifikasi</NavLink>
      <NavLink to="/admin/settings" className={({isActive})=>"admin-link "+(isActive?"active":"")}><Settings size={17}/>Pengaturan web</NavLink>
      <NavLink to="/admin/reports" className={({isActive})=>"admin-link "+(isActive?"active":"")}><ScrollText size={17}/>Laporan & log</NavLink>
    </nav><div className="sidebar-bottom"><ThemeToggle/><span>ADMIN LOKAL · EKISHA</span><NavLink to="/" className="admin-exit"><Activity size={14}/> Lihat sisi user</NavLink></div></aside>
    <main id="admin-content" className="admin-main" tabIndex={-1}><div className="admin-top"><span>STASIUN PUSAT / SISTEM ADMIN</span><span>AKSES TERBATAS · ADMIN</span></div><Outlet/></main></div>;
}
