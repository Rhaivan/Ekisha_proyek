import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, RotateCcw, TrainFront } from "lucide-react";
import { kanaMnemonics } from "../data/kanaMnemonics.js";
import { useAppStore } from "../store/useAppStore.js";
const deck = kanaMnemonics.map((item) => ({ id: item.id, front: item.character, back: item.reading, hint: item.mnemonic, group: "HIRAGANA" }));
function dueAt(card) { return card?.dueAt || 0; }
export default function FlashcardsPage() {
  const [revealed, setRevealed] = useState(false);
  const [lastGrade, setLastGrade] = useState("");
  const progress = useAppStore((state) => state.reviewProgress);
  const gradeCard = useAppStore((state) => state.gradeCard);
  const now = Date.now();
  const due = useMemo(() => deck.filter((card) => dueAt(progress[card.id]) <= now)
    .sort((a, b) => dueAt(progress[a.id]) - dueAt(progress[b.id]) || (progress[a.id]?.lapses || 0) - (progress[b.id]?.lapses || 0)), [progress, now]);
  const card = due[0];
  function grade(value) {
    gradeCard(card.id, value);
    setLastGrade(value);
    setRevealed(false);
  }
  return <div className="user-page creative-page"><Link to="/dashboard" className="back-link"><ArrowLeft size={15} /> Dashboard</Link>
    <header className="page-title"><span className="eyebrow">PERON LATIHAN · SRS</span><h1>Flashcard perjalanan</h1><p>Kartu yang sulit kembali lebih cepat. Ingat dulu sebelum membuka jawabannya.</p></header>
    <div className="srs-status"><span>JADWAL TINJAUAN</span><strong>{due.length} kartu jatuh tempo</strong><span>HIRAGANA · 46 KARTU</span></div>
    {card ? <section className="flashcard-stage"><button className="srs-card" onClick={() => setRevealed(true)} aria-label={revealed ? "Jawaban kartu" : "Buka jawaban kartu"}>
      <span className="srs-card-code">{card.group} · {String(deck.indexOf(card) + 1).padStart(2, "0")}</span>
      <strong lang="ja">{card.front}</strong>
      {revealed ? <div className="srs-answer"><b>{card.back}</b><p>{card.hint}</p></div> : <span className="reveal-hint">Ketuk atau tekan Enter untuk melihat bacaan</span>}
      <span className="srs-stamp">EKISHA</span>
    </button>
    {revealed && <div className="srs-grades" aria-label="Nilai ingatan"><button className="grade-again" onClick={() => grade("again")}><b>Ulangi</b><small>30 detik · kartu sulit</small></button><button className="grade-hard" onClick={() => grade("hard")}><b>Berat</b><small>10 menit</small></button><button className="grade-good" onClick={() => grade("good")}><b>Ingat</b><small>Jadwal berikutnya</small></button></div>}
    {lastGrade && <p className="srs-feedback" role="status">{lastGrade === "again" ? "Kartu ini masuk antrean ulang segera." : "Jadwal kartu berhasil diperbarui."}</p>}</section> :
    <section className="empty-study"><TrainFront size={26} /><h2>Semua kartu sudah ditinjau.</h2><p>Peron berikutnya akan terbuka saat jadwal tinjauan tiba.</p><button className="btn btn-outline" onClick={() => useAppStore.getState().resetDueCards()}>Latih ulang satu putaran <RotateCcw size={15} /></button></section>}
  </div>;
}
