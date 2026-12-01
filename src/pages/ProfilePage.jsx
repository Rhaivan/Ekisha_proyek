import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, TrainFront } from "lucide-react";
import { useAppStore } from "../store/useAppStore.js";
export default function ProfilePage() {
  const user = useAppStore((state) => state.user);
  const level = useAppStore((state) => state.level || "Pemula");
  const xp = useAppStore((state) => state.xp);
  const completed = useAppStore((state) => state.completed.length);
  return <div className="user-page"><div className="page-title"><span className="eyebrow">KARTU PENUMPANG</span><h1>Profil belajar</h1><p>Identitas dan catatan perjalanan belajarmu.</p></div><section className="profile-ticket"><div className="profile-avatar">{user?.name?.slice(0, 1).toUpperCase()}<span><BadgeCheck size={15} /></span></div><div className="profile-data"><span className="eyebrow">PENUMPANG EKISHA · {user?.role?.toUpperCase()}</span><h2>{user?.name}</h2><p>{user?.email}</p><div className="profile-stats"><span><b>{level}</b> Jalur saat ini</span><span><b>{xp} XP</b> Pengalaman</span><span><b>{completed}</b> Stasiun tiba</span></div></div><div className="profile-stamp" lang="ja">学習<br /><small>継続中</small></div></section><div className="profile-links"><Link to="/pengaturan"><TrainFront size={17} /> Atur pengalaman belajarmu <ArrowRight size={16} /></Link><Link to="/dashboard">Kembali ke dashboard <ArrowRight size={16} /></Link></div></div>;
}
