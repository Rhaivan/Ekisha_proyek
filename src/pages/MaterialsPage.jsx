import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Languages, ScrollText, Type } from "lucide-react";
import { RouteBadge, TicketCard } from "../components/UI.jsx";
import { useAppStore } from "../store/useAppStore.js";
const icons = { kana: Type, kanji: ScrollText, kosakata: Languages, "tata-bahasa": BookOpen };
export function MaterialsPage() {
  const [filter, setFilter] = useState("semua");
  const materials = useAppStore((state) => state.contentMaterials);
  const types = ["semua", ...new Set(materials.map((item) => item.type))];
  return <div className="user-page"><div className="page-title"><span className="eyebrow">PETA SELURUH STASIUN</span><h1>Daftar materi</h1><p>Pilih tiket belajar dan singgah sesuai kebutuhanmu.</p></div>
    <div className="filter-row" aria-label="Filter jenis materi">{types.map((type) => <button type="button" key={type} className={filter === type ? "filter-chip selected" : "filter-chip"} aria-pressed={filter === type} onClick={() => setFilter(type)}>{type === "semua" ? "Semua jalur" : type}</button>)}</div>


    {materials.filter((item) => filter === "semua" || item.type === filter).length ? <div className="materials-grid">{materials.filter((item) => filter === "semua" || item.type === filter).map((item) => <Link key={item.id} to={"/materi/" + item.id}><TicketCard code={item.code + " / " + item.level} title={item.title} subtitle={item.japanese + " · " + item.duration + " menit"} route={item.route} /></Link>)}</div> : <section className="empty-study"><BookOpen size={24} /><h2>Belum ada tiket di jalur ini.</h2><p>Coba filter lain atau kembali setelah kondektur menambahkan materi.</p></section>}
  </div>;
}
function Reading({ kana, romaji, showFurigana, showRomaji, base }) {
  return <>{showFurigana && kana && kana !== base && <span className="reading-kana" lang="ja">{kana}</span>}{showRomaji && romaji && <span className="reading-romaji">{romaji}</span>}</>;
}
function Example({ example, settings }) {
  if (!example) return null;
  if (typeof example === "string") return <p>{example}</p>;
  return <details className="material-example"><summary>Contoh kalimat</summary><p lang="ja">{example.japanese}</p>{settings.furigana && <p lang="ja" className="reading-kana">{example.furigana}</p>}{settings.romaji && <p className="reading-romaji">{example.romaji}</p>}<small>{example.translation}</small></details>;
}
export function MaterialDetailPage() {
  const { id } = useParams();
  const storedMaterials = useAppStore((state) => state.contentMaterials);
  const [referenceItem, setReferenceItem] = useState(null);
  const [referenceStatus, setReferenceStatus] = useState("loading");
  useEffect(() => { let active = true; setReferenceItem(null); if (!id.startsWith("ref-")) { setReferenceStatus("ready"); return () => { active = false; }; } setReferenceStatus("loading"); import("../data/curriculumAdapter.js").then(({ loadCurriculumMaterial }) => loadCurriculumMaterial(id)).then((item) => { if (active) { setReferenceItem(item); setReferenceStatus("ready"); } }).catch(() => { if (active) setReferenceStatus("error"); }); return () => { active = false; }; }, [id]);
  const storedItem = storedMaterials.find((entry) => entry.id === id);
  const item = storedItem && referenceItem ? { ...referenceItem, ...storedItem } : storedItem || referenceItem;
  const finishMaterial = useAppStore((state) => state.finishMaterial);
  const recordStudyMinute = useAppStore((state) => state.recordStudyMinute);
  const completed = useAppStore((state) => state.completed.includes(id));
  const settings = useAppStore((state) => state.settings);
  const [visibleCount, setVisibleCount] = useState(40);
  useEffect(() => { const timer = window.setInterval(() => { if (!document.hidden) recordStudyMinute(); }, 60000); return () => window.clearInterval(timer); }, [id, recordStudyMinute]);
  useEffect(() => setVisibleCount(40), [id]);
  if (!item && referenceStatus === "loading") return <div className="user-page route-loading" role="status" aria-live="polite">Menyiapkan materi…</div>;
  if (!item) return <div className="user-page empty-state" role={referenceStatus === "error" ? "alert" : undefined}><span className="eyebrow">JADWAL TIDAK DITEMUKAN</span><h1>Stasiun ini belum ada.</h1><Link className="btn" to="/materi">Kembali ke daftar materi</Link></div>;
  const Icon = icons[item.type] || BookOpen;
  const visibleWords = item.words?.slice(0, visibleCount) || [];
  const visibleKanji = item.kanjiEntries?.slice(0, visibleCount) || [];
  return <article className="user-page material-detail"><Link to="/materi" className="back-link"><ArrowLeft size={15} /> Semua materi</Link>
    <div className="detail-heading"><div><span className="eyebrow">{item.code} · {item.level} · {item.duration} MENIT</span><h1>{item.title}</h1><p lang="ja">{item.japanese}</p></div><RouteBadge route={item.route} /></div>
    <p className="detail-description"><Icon size={17} /> {item.description}</p>
    {item.characters && <section className="lesson-block"><h2>Karakter & bacaan</h2><div className="study-grid">{item.characters.map((character,index) => <div className="study-tile" key={character.jp + index}><strong lang="ja">{character.jp}</strong>{character.furigana && <Reading base={character.jp} kana={character.furigana} romaji={character.romaji} showFurigana={settings.furigana} showRomaji={settings.romaji} />}{!character.furigana && settings.romaji && <span>{character.reading}</span>}<small>{character.meaning}</small></div>)}</div>{item.strokeCount && <p className="lesson-note">Jumlah goresan untuk 水: {item.strokeCount}. Bacaan kun: みず (mizu); bacaan on: スイ (sui).</p>}</section>}
    {item.kanjiEntries && <section className="lesson-block"><h2>Kanji, bacaan, dan radikal</h2><div className="kanji-study-list">{visibleKanji.map((entry) => <article className="kanji-study-row" key={entry.kanji}><strong lang="ja">{entry.kanji}</strong><div><p>{entry.meaning.join(" · ")}</p><small>On: {entry.onyomi.join("、") || "—"} · Kun: {entry.kunyomi.join("、") || "—"}</small><small>Goresan: {entry.strokeCount} · Radikal: {entry.radical.character} ({entry.radical.meaning})</small><div className="kanji-examples">{entry.examples.map((word) => <span key={word.word}><b lang="ja">{word.word}</b> <span lang="ja">{word.reading}</span> · {word.meaning}</span>)}</div></div></article>)}</div>{item.kanjiEntries.length > visibleCount && <button type="button" className="btn btn-outline" onClick={() => setVisibleCount((count) => count + 40)}>Muat 40 kanji berikutnya</button>}</section>}
    {item.words && <section className="lesson-block"><h2>Kosakata di peron ini</h2><div className="word-list">{visibleWords.map((word,index) => <div className="word-row" key={word.jp + index}><strong lang="ja">{word.jp}</strong><Reading base={word.jp} kana={word.furigana} romaji={word.romaji} showFurigana={settings.furigana} showRomaji={settings.romaji} /><small>{word.meaning}</small><Example example={word.example} settings={settings} /></div>)}</div>{item.words.length > visibleCount && <button type="button" className="btn btn-outline" onClick={() => setVisibleCount((count) => count + 40)}>Muat 40 kata berikutnya</button>}</section>}
    {item.grammar && <section className="lesson-block"><h2>Pola tata bahasa</h2>{item.grammar.map((grammar) => <div className="grammar-card" key={grammar.title || grammar.pattern}><span className="eyebrow">{grammar.title || "POLA"}</span><strong lang="ja">{grammar.pattern}</strong><Reading base={grammar.pattern} kana={grammar.furigana} romaji={grammar.reading} showFurigana={settings.furigana} showRomaji={settings.romaji} /><p>{grammar.meaning}</p>{grammar.note && <small>{grammar.note}</small>}{grammar.examples?.length > 0 && <details className="material-example"><summary>{grammar.examples.length} contoh kalimat</summary>{grammar.examples.map((example) => <div key={example.japanese}><p lang="ja">{example.japanese}</p>{settings.furigana && <small lang="ja">{example.furigana}</small>}{settings.romaji && <small>{example.romaji}</small>}<p>{example.translation}</p></div>)}</details>}</div>)}</section>}
    {item.example && <aside className="example-board"><span className="eyebrow">CONTOH · れいぶん</span><Example example={item.example} settings={settings} /></aside>}
    <div className="lesson-footer"><p>Sudah selesai membaca tiket ini?</p><button type="button" className="btn" onClick={() => finishMaterial(item.id)}>{completed ? "Sudah tiba · +20 XP tersimpan" : "Tandai tiba · dapatkan 20 XP"} <ArrowRight size={15} /></button></div>
  </article>;
}