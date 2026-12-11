import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Flame, Flag, Gamepad2, Medal, MessageCircle, Pencil, RotateCcw, TrainFront, Zap } from "lucide-react";

import { RouteBadge, TicketCard, TrainProgress } from "../components/UI.jsx";
import { useAppStore } from "../store/useAppStore.js";
const missions = [
  { id: "lesson", title: "Tiba di satu stasiun materi", detail: "Selesaikan satu tiket belajar", target: 1, key: "lessons", href: "/materi" },
  { id: "game", title: "Mainkan satu mini-game", detail: "Latih kana dengan cara berbeda", target: 1, key: "games", href: "/game/tangkap" },
  { id: "review", title: "Tinjau lima kartu", detail: "Ulangi kartu flashcard", target: 5, key: "reviews", href: "/latihan/flashcard" }
];
const EMPTY_DAILY_STATS = Object.freeze({ lessons: 0, games: 0, reviews: 0 });
const EMPTY_DAILY_MISSIONS = Object.freeze([]);
function localDate() { const date = new Date(); return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-"); }
export default function DashboardPage() {
  const user = useAppStore((state) => state.user);
  const materials = useAppStore((state) => state.contentMaterials);
  const gamification = useAppStore((state) => state.gamification);
  const levels = useAppStore((state) => state.contentLevels);
  const level = useAppStore((state) => state.level || state.user?.level || "Pemula");
  const xp = useAppStore((state) => state.xp);
  const streak = useAppStore((state) => state.streak);
  const completed = useAppStore((state) => state.completed);
  const dailyStatsState = useAppStore((state) => state.dailyStats);
  const dailyMissionsState = useAppStore((state) => state.dailyMissions);
  const missionDate = useAppStore((state) => state.missionDate);
  const today = localDate();
  const dailyStats = dailyStatsState?.date === today ? dailyStatsState : EMPTY_DAILY_STATS;
  const dailyMissions = missionDate === today ? dailyMissionsState : EMPTY_DAILY_MISSIONS;
  const claimMission = useAppStore((state) => state.claimMission);
  const isNew = !completed.length;
  const next = materials.find((item) => !completed.includes(item.id)) || materials[0];
  return <div className="user-page dashboard-page"><section className="welcome-strip"><div><span className="eyebrow">PAPAN KEBERANGKATAN · SELAMAT DATANG</span><h1>Ohayō, {user?.name}.</h1><p>Kereta belajarmu siap. Satu stasiun kecil hari ini sudah cukup berarti.</p></div><span className="welcome-code">{level}</span></section>
    <section className="stats-row"><article><Flame /><span>STREAK</span><strong>{streak} <small>hari</small></strong><p>{streak ? "Pertahankan perjalananmu" : "Mulai rentetanmu hari ini"}</p></article><article><Zap /><span>XP TERKUMPUL</span><strong>{xp}</strong><p>XP dari materi dan misi</p></article><article><Flag /><span>STASIUN TIBA</span><strong>{completed.length} <small>/ {materials.length}</small></strong><p>Setiap tiket membuka jalur</p></article></section>
    <section className="creative-links"><span className="eyebrow">GERBONG LATIHAN</span><Link to="/latihan/flashcard"><RotateCcw size={18} /><span><b>Flashcard SRS</b><small>Kartu jatuh tempo</small></span><ArrowRight size={15} /></Link><Link to="/latihan/mnemonik-kana"><BookOpen size={18} /><span><b>Cerita kana</b><small>46 mnemonic hiragana</small></span><ArrowRight size={15} /></Link><Link to="/latihan/goresan"><Pencil size={18} /><span><b>Studio goresan</b><small>Latihan kana di canvas</small></span><ArrowRight size={15} /></Link><Link to="/game/tangkap"><Gamepad2 size={18} /><span><b>Arcade mini-game</b><small>Lima permainan</small></span><ArrowRight size={15} /></Link><Link to="/percakapan"><MessageCircle size={18} /><span><b>Simulasi percakapan</b><small>Tiga situasi sehari-hari</small></span><ArrowRight size={15} /></Link><Link to="/progres"><Medal size={18} /><span><b>Stempel & peringkat</b><small>Level dan XP mingguan</small></span><ArrowRight size={15} /></Link><Link to="/catatan-kesalahan"><Flag size={18} /><span><b>Catatan kesalahan</b><small>Item yang perlu diulang</small></span><ArrowRight size={15} /></Link></section>
    <section className="map-section"><div className="section-heading"><div><span className="eyebrow">PETA JALUR · YOUR ROUTE MAP</span><h2>Jalur {level} · Midori Line</h2><small>{levels.join(" · ")}</small></div><RouteBadge route="MIDORI" /></div><div className="interactive-map"><TrainProgress value={materials.length ? Math.round(completed.length / materials.length * 100) : 0} /><div className="map-stations">{materials.map((item, index) => <Link key={item.id} to={"/materi/" + item.id} className={"map-stop " + (completed.includes(item.id) ? "arrived" : index === 0 ? "next-stop" : "locked-stop")}><span className="stop-dot">{completed.includes(item.id) ? "✓" : String(index + 1).padStart(2, "0")}</span><strong>{item.title}</strong><small>{item.code} · {item.type}</small>{index > 0 && !completed.includes(item.id) && <span className="stop-lock">SEGERA</span>}</Link>)}</div></div></section>
    <section className="dashboard-lower"><div className="daily-missions"><div className="section-heading"><div><span className="eyebrow">TUGAS KECIL HARI INI</span><h2>Misi harian</h2></div><span className="mission-reset">DISEGARKAN SETIAP HARI</span></div>
      {missions.map((mission) => { const target = gamification.missionTargets?.[mission.id] || mission.target; const value = Math.min(dailyStats[mission.key] || 0, target); const ready = value >= target; const claimed = dailyMissions.includes(mission.id); return <div className="mission-row" key={mission.id}><span className="mission-check">{claimed ? "✓" : ready ? "!" : ""}</span><span><strong>{mission.title}</strong><small>{claimed ? "Selesai · bonus diterima" : mission.detail + " · " + value + "/" + target}</small></span>{claimed ? <b>SELESAI</b> : ready ? <button className="mission-claim" onClick={() => claimMission(mission.id, gamification.dailyMissionXp[mission.id] || 0)}>KLAIM +{gamification.dailyMissionXp[mission.id] || 0} XP</button> : <Link className="mission-go" to={mission.href}>MULAI</Link>}</div>; })}</div>
      <aside className="next-ticket"><span className="eyebrow"><TrainFront size={13} /> KERETA BERIKUTNYA</span>{next ? <><TicketCard code={next.code + " / " + next.level} title={next.title} subtitle={next.japanese + " · " + next.duration + " menit"} route={next.route} stamp={completed.includes(next.id) ? "TIBA" : undefined} /><Link className="btn" to={"/materi/" + next.id}>{isNew ? "Naik kereta pertama" : "Lanjutkan belajar"} <ArrowRight size={15} /></Link></> : <><h2>Jalur sedang kosong.</h2><p>Belum ada tiket materi yang aktif. Cek kembali nanti.</p></>}</aside>
    </section>
  </div>;
}



