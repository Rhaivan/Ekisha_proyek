import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen, Trash2 } from "lucide-react";
import { useAppStore } from "../store/useAppStore.js";
export default function MistakesPage() {
  const mistakes = useAppStore((state) => state.mistakes);
  const clearMistake = useAppStore((state) => state.clearMistake);
  const entries = Object.entries(mistakes).sort((a, b) => b[1].count - a[1].count || b[1].lastAt - a[1].lastAt);
  return <div className="user-page"><Link to="/dashboard" className="back-link"><ArrowLeft size={15} /> Dashboard</Link><header className="page-title"><span className="eyebrow">CATATAN PRIBADI · 復習</span><h1>Catatan kesalahan</h1><p>Jawaban yang keliru dari flashcard dan mini-game terkumpul di sini untuk ditinjau ulang.</p></header>
    {entries.length ? <div className="mistake-list">{entries.map(([id, item]) => <article className="mistake-row" key={id}><div className="mistake-count">{item.count}<small>× salah</small></div><div className="mistake-content"><span className="eyebrow">{item.type || "LATIHAN"} · TERAKHIR {new Date(item.lastAt).toLocaleDateString("id-ID")}</span><h2>{item.item}</h2><p>Jawaban benar: <strong>{item.correctAnswer}</strong></p>{item.note && <small>{item.note}</small>}</div><button aria-label="Hapus catatan ini" onClick={() => clearMistake(id)}><Trash2 size={16} /></button></article>)}</div> :
    <section className="empty-study"><BookOpen size={24} /><h2>Catatanmu masih bersih.</h2><p>Kesalahan yang muncul saat berlatih akan otomatis dicatat di sini.</p><Link className="btn btn-outline" to="/game/tangkap">Coba mini-game</Link></section>}
  </div>;
}
