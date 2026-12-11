import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Volume2 } from "lucide-react";
import { kanaMnemonics } from "../data/kanaMnemonics.js";
export default function KanaMnemonicPage() {
  const [selected, setSelected] = useState(kanaMnemonics[0]);
  function speak() {
    if (!("speechSynthesis" in window)) return;
    const utterance = new SpeechSynthesisUtterance(selected.reading);
    utterance.lang = "ja-JP";
    window.speechSynthesis.speak(utterance);
  }
  return <div className="user-page creative-page"><Link to="/dashboard" className="back-link"><ArrowLeft size={15} /> Dashboard</Link>
    <header className="page-title"><span className="eyebrow">PETA PENGINGAT · ひらがな</span><h1>Kenali bentuk, ingat bunyi.</h1><p>Mnemonik ini alat bantu ingatan, bukan asal-usul bentuk kana. Pilih satu karakter untuk melihat ceritanya.</p></header>
    <div className="kana-layout"><section className="kana-chart" aria-label="Tabel hiragana dasar">{kanaMnemonics.map((item) => <button key={item.id} className={selected.id === item.id ? "kana-cell chosen" : "kana-cell"} onClick={() => setSelected(item)} lang="ja"><strong>{item.character}</strong><small>{item.reading}</small></button>)}</section>
      <aside className="mnemonic-ticket"><span className="eyebrow">KARTU CERITA · {selected.reading.toUpperCase()}</span><strong lang="ja">{selected.character}</strong><div className="mnemonic-reading">{selected.reading}<button onClick={speak} aria-label="Dengarkan pengucapan kana"><Volume2 size={16} /></button></div><p>{selected.mnemonic}</p><span className="mnemonic-foot">STASIUN {String(kanaMnemonics.indexOf(selected) + 1).padStart(2, "0")} / 46</span></aside></div>
  </div>;
}
