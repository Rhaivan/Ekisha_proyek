import { Link } from "react-router-dom";
import { ArrowDown, ArrowRight } from "lucide-react";
import HeroRouteMap from "../components/HeroRouteMap.jsx";
import DepartureBoard from "../components/DepartureBoard.jsx";
import { useAppStore } from "../store/useAppStore.js";
export default function LandingPage() {
  const user = useAppStore((state) => state.user);
  const siteSettings = useAppStore((state) => state.siteSettings);
  const headline = String(siteSettings.landingHeadline || "Naik satu jalur.|Buka dunia baru.").split("|");
  return <div className="landing-page">
    <section className="landing-intro">
      <div className="landing-copy"><span className="eyebrow"><i className="live-dot" /> STASIUN BELAJAR BAHASA JEPANG</span>
        <p className="landing-kicker" lang="ja">{String.fromCodePoint(0x65e5,0x672c,0x8a9e,0x306e,0x65c5,0x3001,0x3053,0x3053,0x304b,0x3089,0x3002)}</p>
        <h1>{headline[0]}{headline[1] && <><br /><em>{headline[1]}</em></>}</h1>
        <p className="landing-desc">{siteSettings.landingText}</p>
        <div className="landing-actions"><Link className="btn" to={user ? "/dashboard" : "/register"}>{user ? "Lanjutkan perjalanan" : "Ambil tiket pertamamu"} <ArrowRight size={16} /></Link><a className="landing-scroll" href="#jadwal"><ArrowDown size={15} /> LIHAT JADWAL</a></div>
      </div>
      <HeroRouteMap />
    </section>
    <DepartureBoard />
  </div>;
}
