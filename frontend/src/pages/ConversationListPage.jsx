import { Link } from "react-router-dom";
import { ArrowRight, MessageCircle } from "lucide-react";
import { useAppStore } from "../store/useAppStore.js";
export default function ConversationListPage() {
  const scenarios = useAppStore((state) => state.contentScenarios);
  return <div className="user-page"><header className="page-title"><span className="eyebrow">LATIHAN BICARA · 会話</span><h1>Situasi sehari-hari</h1><p>Latih ungkapan yang dipakai dalam perjalanan di Jepang.</p></header><div className="scenario-grid">{scenarios.map((item, index) => <Link to={"/percakapan/" + item.id} className="scenario-ticket" key={item.id}><span className="eyebrow">SKENARIO 0{index + 1} · {item.location}</span><MessageCircle size={21}/><h2>{item.title}</h2><p>{Object.keys(item.nodes).length} titik percakapan bercabang</p><span className="scenario-start">Mulai latihan <ArrowRight size={15}/></span></Link>)}</div>{!scenarios.length && <p className="admin-empty">Belum ada skenario tersedia.</p>}</div>;
}
