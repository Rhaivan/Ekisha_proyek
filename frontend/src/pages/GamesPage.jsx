import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Volume2 } from "lucide-react";
import { kanaMnemonics } from "../data/kanaMnemonics.js";
import { useAppStore } from "../store/useAppStore.js";
const gameNames = { tangkap: "Tangkap Kana", pasangan: "Cocokkan Pasangan", susun: "Susun Kalimat", dengar: "Dengar & Pilih", kilat: "Kilat 60 Detik" };
const sentences = [
  { meaning: "Saya makan apel.", answer: ["わたしは", "りんごを", "たべます。"] },
  { meaning: "Ini adalah buku.", answer: ["これは", "ほん", "です。"] },
  { meaning: "Tanaka adalah guru.", answer: ["たなかさんは", "せんせい", "です。"] }
];
const soundCards = [
  { kana: "\u3042", romaji: "a" }, { kana: "\u304d", romaji: "ki" }, { kana: "\u3059", romaji: "su" },
  { kana: "\u306d", romaji: "ne" }, { kana: "\u307b", romaji: "ho" }, { kana: "\u3086", romaji: "yu" }
];
function shuffled(items) { return [...items].sort(() => Math.random() - 0.5); }
export default function GamesPage() {
  const { gameId = "tangkap" } = useParams();
  const recordGameResult = useAppStore((state) => state.recordGameResult);
  const completeRouteStation = useAppStore((state) => state.completeRouteStation);
  const gameConfig = useAppStore((state) => state.gameConfigs[gameId]);
  const recordMistake = useAppStore((state) => state.recordMistake);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState([]);
  const [finished, setFinished] = useState(false);
  const [targetIndex, setTargetIndex] = useState(0);
  const [choice, setChoice] = useState("");
  const [pairs, setPairs] = useState(() => shuffled([...soundCards.slice(0, 4), ...soundCards.slice(0, 4)].map((card, i) => ({ ...card, key: i }))));
  const [open, setOpen] = useState([]);
  const [matched, setMatched] = useState([]);
  const [sentence, setSentence] = useState(() => shuffled(sentences[0].answer));
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [seconds, setSeconds] = useState(60);
  const [round, setRound] = useState(0);
  const [heard, setHeard] = useState(false);
  const saved = useRef(false);
  const target = kanaMnemonics[targetIndex % kanaMnemonics.length];
  const options = useMemo(() => shuffled([target, ...shuffled(kanaMnemonics.filter((item) => item.id !== target.id)).slice(0, 3)]), [targetIndex]);
  const hearOptions = useMemo(() => { const correct = soundCards[round % soundCards.length]; return shuffled([correct, ...shuffled(soundCards.filter((item) => item.romaji !== correct.romaji)).slice(0, 3)]); }, [round]);
  const name = gameNames[gameId] || gameNames.tangkap;

  useEffect(() => {
    if (gameId !== "kilat" || finished) return undefined;
    const timer = window.setInterval(() => setSeconds((value) => {
      if (value <= 1) { window.clearInterval(timer); setFinished(true); return 0; }
      return value - 1;
    }), 1000);
    return () => window.clearInterval(timer);
  }, [gameId, finished]);

  useEffect(() => {
    if (finished && !saved.current) {
      saved.current = true;
      recordGameResult({ gameId, score, mistakes });
    }
  }, [finished, gameId, score, mistakes, recordGameResult]);

  function wrong(id, item, correct, note) {
    const entry = { id, item, correctAnswer: correct, note };
    setMistakes((list) => [...list, entry]);
    recordMistake(id, item, correct, note);
  }
  function answerKana(selected) {
    if (selected === target.character) setScore((v) => v + 10);
    else wrong("kana-" + target.reading, target.character + " (" + target.reading + ")", target.character, "Tangkap Kana");
    setTargetIndex((v) => v + 1);
    if (round + 1 >= 10 && gameId === "tangkap") setFinished(true);
    setRound((v) => v + 1);
  }
  function flip(index) {
    if (open.includes(index) || matched.includes(index) || open.length === 2) return;
    const next = [...open, index];
    setOpen(next);
    if (next.length === 2) {
      const first = pairs[next[0]], second = pairs[next[1]];
      if (first.kana === second.kana) {
        setMatched((value) => [...value, ...next]);
        setScore((value) => value + 10);
        setOpen([]);
        if (matched.length + 2 === pairs.length) setFinished(true);
      } else {
        wrong("pair-" + first.romaji + "-" + second.romaji, second.kana + " / " + second.romaji, first.kana + " / " + first.romaji, "Cocokkan Pasangan");
        window.setTimeout(() => setOpen([]), 650);
      }
    }
  }
  function checkSentence() {
    const expected = sentences[sentenceIndex].answer;
    if (sentence.join("|") === expected.join("|")) setScore((v) => v + 20);
    else wrong("sentence-" + sentenceIndex, sentence.join(" "), expected.join(" "), sentences[sentenceIndex].meaning);
    if (sentenceIndex + 1 >= sentences.length) setFinished(true);
    else { const next = sentenceIndex + 1; setSentenceIndex(next); setSentence(shuffled(sentences[next].answer)); }
  }
  function moveToken(index, direction) {
    const next = [...sentence]; const to = index + direction;
    if (to < 0 || to >= next.length) return;
    [next[index], next[to]] = [next[to], next[index]];
    setSentence(next);
  }
  function say() {
    if (!("speechSynthesis" in window)) { setHeard(false); return; }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(soundCards[round % soundCards.length].kana);
    utterance.lang = "ja-JP";
    window.speechSynthesis.speak(utterance);
    setHeard(true);
  }
  function answerSound(value) {
    const correct = soundCards[round % soundCards.length];
    if (value === correct.romaji) setScore((v) => v + 10);
    else wrong("sound-" + correct.romaji, correct.kana, correct.romaji, "Dengar & Pilih");
    if (round + 1 >= 8) setFinished(true);
    setRound((v) => v + 1); setHeard(false);
  }
  function reset() {
    setScore(0); setMistakes([]); setFinished(false); setTargetIndex(0); setRound(0); setSeconds(60); setOpen([]); setMatched([]); setPairs(shuffled([...soundCards.slice(0, 4), ...soundCards.slice(0, 4)].map((card, i) => ({ ...card, key: i })))); setSentenceIndex(0); setSentence(shuffled(sentences[0].answer)); saved.current = false;
  }
  return <div className="user-page creative-page"><Link to="/dashboard" className="back-link"><ArrowLeft size={15} /> Dashboard</Link>
    <header className="page-title"><span className="eyebrow">ARCADE PERON · MINI-GAME</span><h1>{name}</h1><p>Pilih permainan singkat. Poin masuk ke XP dan jawaban keliru tersimpan di Catatan Kesalahan. Tingkat: {gameConfig?.difficulty || "mudah"}.</p></header>
    <nav className="game-switcher" aria-label="Pilih mini-game">{Object.entries(gameNames).map(([id, label]) => <Link className={id === gameId ? "active" : ""} key={id} to={"/game/" + id}>{label}</Link>)}</nav>
    <div className="game-scoreline"><span>SKOR <b>{score}</b></span>{gameId === "kilat" && <span>WAKTU <b>{seconds} dtk</b></span>}{gameId === "tangkap" && <span>RONDE <b>{Math.min(round + (finished ? 0 : 1), 10)} / 10</b></span>}</div>
    {finished ? <section className="game-finish"><span className="eyebrow">PERMAINAN SELESAI</span><h2>{score} poin</h2><p>{mistakes.length ? mistakes.length + " jawaban keliru ditambahkan ke Catatan Kesalahan." : "Bagus! Tidak ada jawaban keliru di ronde ini."}</p><button className="btn" onClick={reset}>Main lagi</button><Link to="/catatan-kesalahan">Lihat catatan kesalahan</Link></section> :
      gameId === "tangkap" || gameId === "kilat" ? <section className="game-board"><span className="eyebrow">{gameId === "kilat" ? "JAWAB SEBANYAK MUNGKIN" : "PILIH BUNYI YANG COCOK"}</span><strong className="game-kana" lang="ja">{gameId === "kilat" ? target.character : target.character}</strong><div className="game-options">{options.map((item) => <button key={item.id} onClick={() => gameId === "kilat" ? (item.character === target.character ? setScore((v) => v + 5) : wrong("kana-" + target.reading, target.character, target.reading, "Kilat 60 Detik"), setTargetIndex((v) => v + 1), setRound((v) => v + 1)) : answerKana(item.character)}>{item.reading}</button>)}</div>{gameId === "kilat" && <small>Ronde {round + 1} · Ketuk bacaan kana yang benar</small>}</section> :
      gameId === "pasangan" ? <section className="memory-grid">{pairs.map((card, index) => <button key={card.key} className={"memory-card " + (open.includes(index) || matched.includes(index) ? "turned" : "")} onClick={() => flip(index)} aria-label={"Kartu " + (open.includes(index) || matched.includes(index) ? card.romaji : index + 1)}>{open.includes(index) || matched.includes(index) ? <><b lang="ja">{card.kana}</b><small>{card.romaji}</small></> : "駅"}</button>)}</section> :
      gameId === "susun" ? <section className="sentence-game"><span className="eyebrow">SUSUN POTONGAN MENJADI KALIMAT</span><p className="sentence-meaning">{sentences[sentenceIndex].meaning}</p><div className="sentence-tray">{sentence.map((token, index) => <div className="sentence-token" key={token} draggable onDragStart={(event) => dragToken(event, index)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropToken(event, index)}><span lang="ja">{token}</span><div><button onClick={() => moveToken(index, -1)} aria-label="Geser ke kiri">←</button><button onClick={() => moveToken(index, 1)} aria-label="Geser ke kanan">→</button></div></div>)}</div><button className="btn" onClick={checkSentence}>Periksa susunan</button></section> :
      gameId === "dengar" ? <section className="listen-game"><span className="eyebrow">DENGARKAN PELAFALAN</span><button className="listen-button" onClick={say}><Volume2 size={22} /> Putar suara Jepang</button>{!heard && <small>Aktifkan suara, lalu pilih bacaan yang kamu dengar.</small>}<div className="game-options">{hearOptions.map((item) => <button key={item.romaji} onClick={() => answerSound(item.romaji)}>{item.romaji}</button>)}</div>{!("speechSynthesis" in window) && <p role="status">Browser ini tidak mendukung sintesis suara.</p>}</section> :
      <section className="empty-state"><h2>Game tidak ditemukan</h2><Link to="/game/tangkap">Kembali ke arcade</Link></section>}
  </div>;
}





