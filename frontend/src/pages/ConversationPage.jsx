import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { scenarios } from "../data/conversations.js";
import { useAppStore } from "../store/useAppStore.js";
export default function ConversationPage() {
  const { scenarioId } = useParams();
  const scenarios = useAppStore((state) => state.contentScenarios);
  const scenario = scenarios.find((item) => item.id === scenarioId);
  const [nodeId, setNodeId] = useState(scenario?.start);
  const [history, setHistory] = useState([]);
  const addXp = useAppStore((state) => state.completeMission);
  if (!scenario) return <main className="user-page empty-state"><h1>Skenario tidak ditemukan.</h1><Link to="/percakapan">Pilih skenario</Link></main>;
  const node = scenario.nodes[nodeId];
  function choose(choice) {
    setHistory((items) => [...items, choice]);
    setNodeId(choice.next);
  }
  function restart() { setNodeId(scenario.start); setHistory([]); }
  return <div className="user-page creative-page"><Link to="/percakapan" className="back-link"><ArrowLeft size={15} /> Semua skenario</Link>
    <header className="page-title"><span className="eyebrow">SIMULASI PERCAKAPAN · {scenario.location.toUpperCase()}</span><h1>{scenario.title}</h1><p>Pilih respons untuk melanjutkan percakapan. Bacaan romaji dan arti tersedia pada tiap baris.</p></header>
    <section className="conversation-board"><div className="conversation-route"><span>あなた · KAMU</span><i /><span>{scenario.location}</span></div>
      {history.map((line, index) => <article className="dialogue user-dialogue" key={index}><span className="dialogue-speaker">KAMU</span><strong lang="ja">{line.japanese}</strong><small>{line.romaji}</small><p>{line.meaning}</p></article>)}
      <article className="dialogue"><span className="dialogue-speaker">{node.speaker}</span><strong lang="ja">{node.japanese}</strong><small>{node.romaji}</small><p>{node.meaning}</p></article>
      {node.choices.length ? <div className="conversation-choices"><span className="eyebrow">PILIH JAWABANMU</span>{node.choices.map((choice) => <button key={choice.japanese} onClick={() => choose(choice)}><strong lang="ja">{choice.japanese}</strong><span>{choice.romaji}</span><small>{choice.meaning}</small></button>)}</div> : <div className="conversation-end"><p>Perjalanan percakapan selesai.</p><button className="btn btn-outline" onClick={restart}><RotateCcw size={15} /> Ulangi skenario</button></div>}
    </section>
  </div>;
}


