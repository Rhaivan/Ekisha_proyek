import { useState } from "react";
import { ArrowUpRight, Bell, Check, CircleHelp, Menu } from "lucide-react";
import { Button, DemoModal, RouteBadge, StationName, TextInput, TicketCard, Toast, TrainProgress } from "../components/UI.jsx";
export default function ShowcasePage({ admin = false }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  return <div className="showcase" id="komponen">
    <section className="intro"><div className="intro-copy"><span className="eyebrow"><i className="live-dot" /> PAPAN KEBERANGKATAN · DESIGN SYSTEM 01</span>
      <h1>Semua perjalanan<br /><em>dimulai dari sini.</em></h1><p>Stasiun kecil untuk latihan besar. Kenali sistem tiket, jalur, dan papan informasi Ekisha.</p>
      <div className="intro-actions"><Button onClick={() => setModalOpen(true)}>Lihat pengumuman <ArrowUpRight size={16} /></Button><Button variant="outline" onClick={() => setToastOpen(true)}><Bell size={15} /> Panggil kondektur</Button></div></div>
      <div className="departure-board"><div className="board-head"><span>電車案内 · KEBERANGKATAN</span><span className="board-live">● LANGSUNG</span></div>
        <div className="board-row"><span className="mono">09:40</span><strong>JLPT N5 · Dasar</strong><span className="board-platform">2番線</span><span className="board-status">TEPAT WAKTU</span></div>
        <div className="board-row"><span className="mono">10:15</span><strong>Kosakata harian</strong><span className="board-platform">4番線</span><span className="board-status delayed">5 MENIT</span></div>
        <div className="board-row"><span className="mono">10:30</span><strong>Kanji tingkat awal</strong><span className="board-platform">1番線</span><span className="board-status">TEPAT WAKTU</span></div><div className="board-foot">PERUBAHAN JADWAL AKAN DITAMPILKAN DI SINI</div></div>
      <div className="intro-stamp" aria-hidden="true">学<br /><small>毎日</small></div></section>
    <section className="component-section"><StationName code={admin ? "A-01" : "N-01"} title="Peron komponen" japanese="部品ホーム">12 KOMPONEN</StationName>
      <div className="component-grid">
        <article className="specimen specimen-wide"><div className="specimen-label">01 · TIKET MATERI</div><TicketCard code="N-01 / BAB 01" title="Salam dan perkenalan" subtitle="あいさつ · 8 menit · 6 kosakata" route="MIDORI" stamp="合格" /></article>
        <article className="specimen"><div className="specimen-label">02 · LENCANA JALUR</div><div className="badge-row"><RouteBadge route="MIDORI" /><RouteBadge route="AO" /><RouteBadge route="AKAI" /></div><p className="specimen-note">Warna jalur menunjukkan level pembelajaran.</p></article>
        <article className="specimen"><div className="specimen-label">03 · TOMBOL</div><div className="button-stack"><Button>Mulai belajar <ArrowUpRight size={15} /></Button><Button variant="outline">Simpan tiket <Check size={15} /></Button><Button variant="quiet">Baca panduan <CircleHelp size={15} /></Button></div></article>
        <article className="specimen specimen-wide"><div className="specimen-label">04 · PROGRES PERJALANAN</div><div className="progress-card"><div className="progress-heading"><span>Perjalanan N5-mu</span><strong>12 / 28 stasiun</strong></div><TrainProgress value={43} /></div></article>
        <article className="specimen"><div className="specimen-label">05 · FORMULIR</div><TextInput label="Nama stasiun" placeholder="Contoh: Shinjuku" hint="Maksimal 32 karakter" /><div className="input-actions"><Button variant="outline">Cari stasiun</Button></div></article>
        <article className="specimen"><div className="specimen-label">06 · NOTIFIKASI</div><div className="mini-toast"><Toast onClose={() => {}}>Progres tersimpan.</Toast></div><p className="specimen-note">Notifikasi singkat dengan status yang jelas.</p></article>
        <article className="specimen specimen-wide"><div className="specimen-label">07 · NAMA STASIUN</div><StationName code="N-02" title="Konnichiwa" japanese="こんにちは · SAPAAN DASAR">PERON 1</StationName></article>
      </div><div className="mobile-note"><Menu size={16} /> Navigasi tetap nyaman di layar kecil.</div></section>
    <DemoModal open={modalOpen} onClose={() => setModalOpen(false)} />{toastOpen && <div className="toast-fixed"><Toast onClose={() => setToastOpen(false)}>Kondektur segera hadir di peron.</Toast></div>}
  </div>;
}
