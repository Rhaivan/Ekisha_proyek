import { Link } from "react-router-dom";
import { ArrowLeft, Award, BookOpen, Flame, Gamepad2, TrainFront, Zap } from "lucide-react";
import { useAppStore } from "../store/useAppStore.js";
const badgeIcons = { ticket: BookOpen, game: Gamepad2, kana: TrainFront, streak: Flame, xp: Zap, train: Award };
function levelFor(xp) { return Math.floor(xp / 100) + 1; }
function mondayKey(date = new Date()) {
  const day = (date.getDay() + 6) % 7;
  const monday = new Date(date); monday.setDate(date.getDate() - day);
  return [monday.getFullYear(), String(monday.getMonth() + 1).padStart(2, "0"), String(monday.getDate()).padStart(2, "0")].join("-");
}
export default function ProgressPage() {
  const state = useAppStore();
  const xp = state.xp;
  const currentLevel = levelFor(xp);
  const pointsToNext = 100 - (xp % 100);
  const weekKey = mondayKey();
  const scores = state.weeklyWeek === weekKey ? state.weeklyScores : {};
  let passengers = [];
  try { passengers = JSON.parse(localStorage.getItem("ekisha-local-users") || "[]"); } catch {}
  const board = passengers.map((user) => ({ id: user.id, name: user.name, score: scores[user.id] || 0 })).filter((entry) => entry.score > 0 || entry.id === state.user?.id).sort((a, b) => b.score - a.score);
  const reviewedCount = Object.values(state.reviewProgress).filter((item) => item.repetitions > 0).length;
  const conditionValue = { lessons: state.completed.length, games: state.gameStats.games, reviews: reviewedCount, streak: state.streak, xp: state.xp, lightning: state.gameStats.lightningBest };
  const badgeCatalog = state.badgeDefinitions.map((badge) => ({ ...badge, unlocked: (conditionValue[badge.condition] || 0) >= Number(badge.threshold) }));
  const earned = badgeCatalog.filter((badge) => badge.unlocked);
  const nextBadge = badgeCatalog.filter((badge) => !badge.unlocked);
  return <div className="user-page"><Link to="/dashboard" className="back-link"><ArrowLeft size={15} /> Dashboard</Link><header className="page-title"><span className="eyebrow">PAPAN PRESTASI · CAPAIAN</span><h1>XP, level & stempel</h1><p>Aktivitas belajar menambah XP, menjaga streak, dan membuka lencana.</p></header>
    <section className="rank-panel"><div className="rank-mark"><Award size={28} /></div><div><span className="eyebrow">LEVEL PENUMPANG</span><h2>Level {currentLevel}</h2><p>{xp} XP terkumpul · {pointsToNext} XP menuju level {currentLevel + 1}</p><div className="rank-progress"><span style={{ width: (xp % 100) + "%" }} /></div></div><div className="rank-xp"><Zap size={18} /> {xp} XP</div></section>
    <div className="progress-columns"><section className="badge-section"><div className="section-heading"><div><span className="eyebrow">KOLEKSI HANKO</span><h2>Stempel pencapaian</h2></div><span>{earned.length} / {badgeCatalog.length}</span></div><div className="badge-grid">{badgeCatalog.map((badge) => { const Icon = badgeIcons[badge.icon] || Award; return <article key={badge.id} className={badge.unlocked ? "badge-card unlocked" : "badge-card locked"}><span><Icon size={21}/></span><strong>{badge.title}</strong><small>{badge.text} · {badge.threshold}</small><b>{badge.unlocked ? "DIDAPATKAN" : "BELUM TERBUKA"}</b></article>; })}</div></section>
      <aside className="leaderboard"><span className="eyebrow">PAPAN PERINGKAT · MINGGU INI</span><h2>Penumpang teraktif</h2><p className="leaderboard-note">Peringkat dihitung dari XP minggu ini pada akun di browser ini.</p>{board.length ? board.map((entry, index) => <div className={"leader-row " + (entry.id === state.user?.id ? "you" : "")} key={entry.id}><span>{String(index + 1).padStart(2, "0")}</span><strong>{entry.name}{entry.id === state.user?.id ? " · Kamu" : ""}</strong><b>{entry.score} XP</b></div>) : <p>Belum ada aktivitas minggu ini. Mulai satu materi untuk masuk papan.</p>}</aside>
    </div><section className="next-stamps"><span className="eyebrow">STEMPEL BERIKUTNYA</span>{nextBadge.slice(0, 3).map((badge) => <span key={badge.id}><Award size={15} /> {badge.title} — {badge.text}</span>)}</section>
  </div>;
}
