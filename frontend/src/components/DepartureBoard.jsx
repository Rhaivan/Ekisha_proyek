import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Clock3, X } from "lucide-react";
import { Link } from "react-router-dom";
import materials from "../data/materials.json";
import hiragana from "../data/hiragana.json";
import katakana from "../data/katakana.json";
import { useAppStore } from "../store/useAppStore.js";
import { Modal } from "../components/UI.jsx";

const brokenByteMap = { 0x20ac:0x80,0x201a:0x82,0x0192:0x83,0x201e:0x84,0x2026:0x85,0x2020:0x86,0x2021:0x87,0x02c6:0x88,0x2030:0x89,0x0160:0x8a,0x2039:0x8b,0x0152:0x8c,0x017d:0x8e,0x2018:0x91,0x2019:0x92,0x201c:0x93,0x201d:0x94,0x2022:0x95,0x2013:0x96,0x2014:0x97,0x02dc:0x98,0x2122:0x99,0x0161:0x9a,0x203a:0x9b,0x0153:0x9c,0x017e:0x9e,0x0178:0x9f };
function cleanJapanese(value) {
  if (typeof value !== "string" || !/[\u00c3\u00c2\u00e3\u00e4\u00e5\u00e6\u00e8\u00e9\u00e5\u00a5\u00b0]/.test(value)) return value || "";
  try {
    const bytes = Uint8Array.from([...value].map((character) => {
      const code = character.codePointAt(0);
      return brokenByteMap[code] ?? (code <= 255 ? code : 63);
    }));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch { return value; }
}
function basicKana(data) {
  const group = data.groups?.find((item) => item.id === "basic");
  return (group?.items || []).slice(0, 3).map((item) => ({ text: cleanJapanese(item.kana), reading: item.romaji }));
}
function makeDepartureData() {
  const kanaMaterial = materials.find((item) => item.id === "kana-hiragana") || materials.find((item) => item.type === "kana");
  const vocabMaterial = materials.find((item) => item.id === "aisatsu-n5") || materials.find((item) => item.type === "kosakata");
  const kanjiMaterial = materials.find((item) => item.id === "kanji-mizu") || materials.find((item) => item.type === "kanji");
  const hiraExamples = basicKana(hiragana);
  const kataExamples = basicKana(katakana);
  const kanaExamples = [hiraExamples[0], kataExamples[0], hiraExamples[1]].filter(Boolean);
  const vocabWords = (vocabMaterial?.words || []).slice(0, 3).map((word) => ({ text: cleanJapanese(word.jp), reading: cleanJapanese(word.furigana || word.romaji), meaning: word.meaning }));
  const kanjiExamples = (kanjiMaterial?.characters || []).slice(0, 3).map((entry) => ({ text: cleanJapanese(entry.jp), reading: cleanJapanese(entry.furigana || entry.romaji), meaning: entry.meaning }));
  const duration = (item, fallback) => Math.max(1, Number(item?.duration) || fallback);
  const xp = (item, minutes) => Number(item?.xpReward) || minutes * 2;
  return [
    { id: "kana", track: "01", title: "Kana Express", detail: "Hiragana · Katakana", color: "green", level: kanaMaterial?.level || "N5", minutes: duration(kanaMaterial, 10), xp: xp(kanaMaterial, duration(kanaMaterial, 10)), description: kanaMaterial?.description || "Kenali bunyi kana dasar.", examples: kanaExamples.slice(0, 3), question: { prompt: `Kana mana yang berbunyi ${kanaExamples[0]?.reading || "a"}?`, options: hiraExamples.slice(0, 3).map((entry) => entry.text), answer: 0 } },
    { id: "vocabulary", track: "02", title: "Kotoba Local", detail: "Kosakata pemula", color: "blue", level: vocabMaterial?.level || "N5", minutes: duration(vocabMaterial, 8), xp: xp(vocabMaterial, duration(vocabMaterial, 8)), description: vocabMaterial?.description || "Ungkapan dasar untuk menyapa dan memperkenalkan diri.", examples: vocabWords, question: { prompt: `Apa arti “${vocabWords[0]?.text || "こんにちは"}”?`, options: vocabWords.map((entry) => entry.meaning), answer: 0 } },
    { id: "kanji", track: "03", title: "Kanji Rapid", detail: "Kanji N5", color: "red", level: kanjiMaterial?.level || "N5", minutes: duration(kanjiMaterial, 7), xp: xp(kanjiMaterial, duration(kanjiMaterial, 7)), description: kanjiMaterial?.description || "Kenali kanji dasar beserta bacaan dan artinya.", examples: kanjiExamples, question: { prompt: `Apa arti kanji “${kanjiExamples[0]?.text || "水"}”?`, options: kanjiExamples.map((entry) => entry.meaning), answer: 0 } }
  ];
}
const departures = makeDepartureData();
const formatTime = (value) => new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).format(value);
const formatDate = (value) => new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(value);

export default function DepartureBoard() {
  const user = useAppStore((state) => state.user);
  const [now, setNow] = useState(() => new Date());
  const [selected, setSelected] = useState(null);
  const [practice, setPractice] = useState(null);
  const [answer, setAnswer] = useState(null);
  const [flapReady, setFlapReady] = useState(false);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    const reveal = window.setTimeout(() => setFlapReady(true), 80);
    return () => { window.clearInterval(timer); window.clearTimeout(reveal); };
  }, []);
  const selectedTrain = useMemo(() => departures.find((train) => train.id === selected), [selected]);
  const startPractice = () => { setAnswer(null); setPractice(selectedTrain); };
  const closePractice = () => { setPractice(null); setAnswer(null); };

  return <>
    <section className="departure-section" id="jadwal" aria-labelledby="departure-heading">
      <div className="departure-title">
        <div><span className="eyebrow departure-kicker"><span className="departure-kicker-latin">JADWAL HARI INI ·</span><span className="departure-kicker-jp" lang="ja">きょう</span></span><h2 id="departure-heading">Kereta belajar berikutnya</h2></div>
        <div className="departure-clock" aria-label={`Waktu ${formatTime(now)}, ${formatDate(now)}`}><Clock3 size={15} aria-hidden="true"/><span><time>{formatTime(now)}</time><small>{formatDate(now)}</small></span></div>
      </div>
      <div className="departure-list" aria-label="Pilihan kereta belajar">
        {departures.map((train, index) => <button type="button" className={`departure-item departure-item-${train.color}${index === 0 ? " is-next" : ""}`} key={train.id} aria-expanded={selected === train.id} onClick={() => setSelected((current) => current === train.id ? null : train.id)}>
          <span className={`departure-state${flapReady ? " is-flap-ready" : ""}`}><span>{index === 0 ? "BERIKUTNYA" : "SIAP NAIK"}</span></span>
          <span className={`departure-track track-${train.color}`}>{train.track}</span>
          <span className="departure-name"><strong>{train.title}</strong><small>{train.detail}</small></span>
          <span className="departure-meta"><span>± {train.minutes} mnt</span><span>+{train.xp} XP</span><span>{train.level}</span></span>
          <ArrowRight className="departure-arrow" size={17} aria-hidden="true" />
        </button>)}
      </div>
      {selectedTrain && <section className="departure-preview" aria-live="polite" aria-label={`Pratinjau ${selectedTrain.title}`}>
        <div className="departure-preview-heading"><div><span className="eyebrow">PRATINJAU TIKET · {selectedTrain.level}</span><h3>{selectedTrain.title}</h3></div><button type="button" className="departure-close" onClick={() => setSelected(null)} aria-label="Tutup pratinjau"><X size={16}/></button></div>
        <p>{selectedTrain.description}</p>
        <div className="departure-examples" aria-label="Contoh materi">{selectedTrain.examples.map((example, index) => <span key={`${example.text}-${index}`}><b lang="ja">{example.text}</b>{example.reading && <small className="departure-reading">{example.reading}</small>}{example.meaning && <small>{example.meaning}</small>}</span>)}</div>
        <button type="button" className="btn" onClick={startPractice}>Coba gratis <ArrowRight size={15}/></button>
      </section>}
      <div className="landing-bottom"><span lang="ja">{String.fromCodePoint(0x6b21,0x306f,0x3001,0x3042,0x306a,0x305f,0x306e,0x756a,0x3067,0x3059,0x3002)}</span><Link to={user ? "/dashboard" : "/register"} className="landing-next-link">{user ? "Lanjut ke dashboard" : "Daftar dan naik"}<ArrowRight size={14}/></Link></div>
    </section>
    <Modal open={Boolean(practice)} onClose={closePractice} title={practice ? `Latihan singkat · ${practice.title}` : "Latihan singkat"}>
      {practice && <div className="free-practice"><p>{practice.question.prompt}</p><div className="free-practice-options">{practice.question.options.filter(Boolean).map((option, index) => <button type="button" key={`${option}-${index}`} disabled={answer !== null} className={answer === index ? (index === practice.question.answer ? "is-correct" : "is-wrong") : ""} onClick={() => setAnswer(index)} lang={/[\u3040-\u30ff\u4e00-\u9fff]/.test(option) ? "ja" : undefined}>{option}</button>)}</div>{answer !== null && <p className="free-practice-feedback" role="status">{answer === practice.question.answer ? "Tepat! Tiket mini ini berhasil kamu cap." : `Belum tepat. Jawaban yang benar: ${practice.question.options[practice.question.answer]}.`}</p>}</div>}
    </Modal>
  </>;
}
