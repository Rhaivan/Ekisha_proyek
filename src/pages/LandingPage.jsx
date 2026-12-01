import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight, Clock3, Map, TrainFront } from "lucide-react";
import { useAppStore } from "../store/useAppStore.js";
const departures = [
  { time: "09:00", track: "01", title: "Kana Express", detail: "Hiragana · Katakana", color: "green" },
  { time: "09:20", track: "02", title: "Kotoba Local", detail: "Kosakata pemula", color: "blue" },
  { time: "09:40", track: "03", title: "Kanji Rapid", detail: "Kanji N5", color: "red" }
];
export default function LandingPage() {
  const user = useAppStore((state) => state.user);
  const siteSettings = useAppStore((state) => state.siteSettings);
  const headline = String(siteSettings.landingHeadline || "Naik satu jalur.|Buka dunia baru.").split("|");
  return <div className="landing-page">
    <section className="landing-intro">
      <div className="landing-copy"><span className="eyebrow"><i className="live-dot" /> STASIUN BELAJAR BAHASA JEPANG</span>
        <p className="landing-kicker" lang="ja">日本語の旅、ここから。</p>
        <h1>{headline[0]}{headline[1] && <><br /><em>{headline[1]}</em></>}</h1>
        <p className="landing-desc">{siteSettings.landingText}</p>
        <div className="landing-actions"><Link className="btn" to={user ? "/dashboard" : "/register"}>{user ? "Lanjutkan perjalanan" : "Ambil tiket pertamamu"} <ArrowRight size={16} /></Link><a className="landing-scroll" href="#jadwal"><ArrowDown size={15} /> LIHAT JADWAL</a></div>
      </div>
      <div className="route-map-art" role="img" aria-label="Ilustrasi jalur kereta dengan tiga stasiun">
        <div className="map-note"><Map size={15} /> PETA JALUR PEMULA <span>N5</span></div>
        <div className="map-line"><span className="map-station station-one"><i /><b>N-01</b><small>Hiragana</small></span><span className="map-station station-two"><i /><b>N-02</b><small>Kosakata</small></span><span className="map-station station-three"><i /><b>N-03</b><small>Kalimat</small></span><span className="map-train"><TrainFront size={25} /></span></div>
        <div className="map-caption">新宿 SHINJUKU <span>→</span> äº¬éƒ½ KYOTO</div><div className="map-stamp">出発<br /><small>BERANGKAT</small></div>
      </div>
    </section>
    <section className="departure-section" id="jadwal"><div className="departure-title"><div><span className="eyebrow">JADWAL HARI INI · きょう</span><h2>Kereta belajar berikutnya</h2></div><span className="clock-note"><Clock3 size={14} /> BERANGKAT KAPAN SAJA</span></div>
      <div className="departure-list">{departures.map((item) => <article className="departure-item" key={item.track}><span className="departure-time">{item.time}</span><span className={"departure-track track-" + item.color}>{item.track}</span><div><h3>{item.title}</h3><p>{item.detail}</p></div><span className="departure-state">SIAP NAIK</span><ArrowRight size={16} /></article>)}</div>
      <div className="landing-bottom"><span>次は、あなたの番です。</span><Link to={user ? "/dashboard" : "/register"}>Mulai dari stasiun pertama <ArrowRight size={14} /></Link></div>
    </section>
  </div>;
}

