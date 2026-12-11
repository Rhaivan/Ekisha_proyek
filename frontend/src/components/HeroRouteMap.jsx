import { Map, TrainFront } from "lucide-react";
const ja = (...points) => String.fromCodePoint(...points);
export default function HeroRouteMap() {
  return (
    <div
      className="route-map-art"
      role="img"
      aria-label="Peta jalur pemula: Hiragana N-01, Kosakata N-02, Kalimat N-03; dari Shinjuku menuju Kyoto."
    >
      <div className="map-note"><Map size={15} aria-hidden="true" /> PETA JALUR PEMULA <span>N5</span></div>
      <div className="map-line">
        <span className="map-station station-one"><i /><b>N-01</b><small>Hiragana</small></span>
        <span className="map-station station-two"><i /><b>N-02</b><small>Kosakata</small></span>
        <span className="map-station station-three"><i /><b>N-03</b><small>Kalimat</small></span>
        <span className="map-train"><TrainFront size={25} aria-hidden="true" /></span>
      </div>
      <div className="map-caption">
        <span>{ja(0x65b0, 0x5bbf)} SHINJUKU</span><span aria-hidden="true">→</span><span>{ja(0x4eac, 0x90fd)} KYOTO</span>
      </div>
      <div className="map-stamp"><strong>{ja(0x51fa, 0x767a)}</strong><small>BERANGKAT</small></div>
    </div>
  );
}
