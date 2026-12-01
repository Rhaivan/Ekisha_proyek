import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Eraser } from "lucide-react";
const guides = [
  { kana: "\u3042", name: "a", strokes: ["Tarik garis mendatar dari kiri ke kanan.", "Mulai dari atas, turun lalu lengkungkan ke kiri.", "Mulai dari atas, buat lengkung kecil dan akhiri ke kanan bawah."] },
  { kana: "\u3044", name: "i", strokes: ["Tarik goresan pendek dari atas ke bawah, sedikit melengkung.", "Tarik goresan kedua dari atas ke bawah dengan lengkung lebih panjang."] },
  { kana: "\u3046", name: "u", strokes: ["Buat titik kecil dari kiri atas ke kanan bawah.", "Mulai di atas, tarik mendatar lalu lengkungkan turun ke kiri dan ke kanan."] },
  { kana: "\u3048", name: "e", strokes: ["Buat titik kecil dari kiri atas ke kanan bawah.", "Tarik mendatar dari kiri, lalu bentuk lengkung dan ekor ke kanan."] },
  { kana: "\u304a", name: "o", strokes: ["Tarik garis mendatar dari kiri ke kanan.", "Mulai di atas garis, tarik turun dan lengkungkan ke kiri.", "Buat lengkung kecil terpisah di sisi kanan."] },
  { kana: "\u304b", name: "ka", strokes: ["Tarik garis pendek mendatar dari kiri ke kanan.", "Mulai di atas, turun melengkung ke kiri.", "Buat goresan tegak di sisi kanan."] },
  { kana: "\u304d", name: "ki", strokes: ["Tarik garis mendatar atas dari kiri ke kanan.", "Tarik garis mendatar kedua dari kiri ke kanan.", "Mulai di tengah, turun lalu lengkungkan ke kiri.", "Buat goresan pendek terpisah di kanan bawah."] },
  { kana: "\u304f", name: "ku", strokes: ["Satu goresan bersudut: mulai dari kiri atas, turun serong, lalu belok ke kanan bawah."] },
  { kana: "\u3051", name: "ke", strokes: ["Tarik garis pendek dari kiri ke kanan di bagian atas.", "Tarik garis panjang ke bawah di sisi kiri.", "Tarik garis dari tengah ke kanan, lalu turunkan ujungnya."] },
  { kana: "\u3053", name: "ko", strokes: ["Tarik garis pendek mendatar dari kiri ke kanan.", "Tarik garis bawah dari kiri, lalu belok naik di ujung kanan."] }
];
export default function StrokePracticePage() {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const [index, setIndex] = useState(0);
  const [stroke, setStroke] = useState(0);
  const [keyboardStatus, setKeyboardStatus] = useState("Kursor kanvas berada di tengah.");
  const keyboardCursor = useRef({ x: 0.5, y: 0.5 });
  const keyboardAnchor = useRef(null);
  const guide = guides[index];
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    const bounds = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = bounds.width * ratio;
    canvas.height = bounds.height * ratio;
    context.scale(ratio, ratio);
    context.lineWidth = 6;
    context.lineCap = "round";
    context.lineJoin = "round";
    context.strokeStyle = "#192b35";
  }, [index]);
  function point(event) {
    const rect = canvasRef.current.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }
  function start(event) {
    drawing.current = true;
    canvasRef.current.setPointerCapture(event.pointerId);
    const context = canvasRef.current.getContext("2d");
    const p = point(event);
    context.beginPath();
    context.moveTo(p.x, p.y);
  }
  function move(event) {
    if (!drawing.current) return;
    const p = point(event);
    const context = canvasRef.current.getContext("2d");
    context.lineTo(p.x, p.y);
    context.stroke();
  }
  function end() { drawing.current = false; }
  function drawWithKeyboard(event) {
    const directions = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0], ArrowUp: [0, -0.05], ArrowDown: [0, 0.05] };
    if (directions[event.key]) { event.preventDefault(); const [dx, dy] = directions[event.key]; keyboardCursor.current = { x: Math.max(0, Math.min(1, keyboardCursor.current.x + dx)), y: Math.max(0, Math.min(1, keyboardCursor.current.y + dy)) }; const canvas = canvasRef.current; const ctx = canvas.getContext("2d"); const pos = keyboardCursor.current; const x = pos.x * canvas.clientWidth; const y = pos.y * canvas.clientHeight; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); setKeyboardStatus("Posisi kursor diperbarui. Tekan Enter untuk menetapkan titik."); return; }
    if (event.key === "Escape") { keyboardAnchor.current = null; setKeyboardStatus("Titik awal dibatalkan."); return; }
    if (event.key === "Enter") { event.preventDefault(); const canvas = canvasRef.current; const ctx = canvas.getContext("2d"); const pos = keyboardCursor.current; const point = { x: pos.x * canvas.clientWidth, y: pos.y * canvas.clientHeight }; if (!keyboardAnchor.current) { keyboardAnchor.current = point; setKeyboardStatus("Titik awal ditetapkan. Pindahkan kursor, lalu tekan Enter untuk menggambar segmen."); } else { ctx.beginPath(); ctx.moveTo(keyboardAnchor.current.x, keyboardAnchor.current.y); ctx.lineTo(point.x, point.y); ctx.stroke(); keyboardAnchor.current = point; setKeyboardStatus("Segmen tergambar. Lanjutkan dengan panah dan Enter, atau tekan Escape untuk berhenti."); } }
  }
  function clear() {
    const canvas = canvasRef.current;
    canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
  }
  function advanceStroke() { setStroke((current) => (current + 1) % guide.strokes.length); }
  return <div className="user-page creative-page"><Link to="/dashboard" className="back-link"><ArrowLeft size={15} /> Dashboard</Link>
    <header className="page-title"><span className="eyebrow">PERON KALIGRAFI · KANA</span><h1>Latihan goresan</h1><p>Ikuti petunjuk urutan, lalu tulis kana di area latihan. Gunakan jari, stylus, atau mouse.</p></header>
    <section className="stroke-workbench"><div className="stroke-controls"><label className="field"><span>Pilih kana</span><select value={index} onChange={(event) => { setIndex(Number(event.target.value)); setStroke(0); }}>{
      guides.map((item, itemIndex) => <option key={item.name} value={itemIndex}>{item.kana} · {item.name}</option>)
    }</select></label><button className="btn btn-outline" onClick={clear}><Eraser size={15} /> Hapus tulisan</button></div>
      <div className="stroke-board"><span className="stroke-reference" lang="ja" aria-hidden="true">{guide.kana}</span><canvas ref={canvasRef} className="writing-canvas" tabIndex={0} role="application" aria-describedby="stroke-canvas-help" aria-label={"Area menulis kana " + guide.name} onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onKeyDown={drawWithKeyboard} /></div>
      <p id="stroke-canvas-help" className="stroke-canvas-help">Gambar dengan pointer, atau fokuskan kanvas: gunakan tombol panah untuk memindahkan kursor, Enter untuk menggambar segmen, dan Escape untuk membatalkan titik awal.</p><p className="sr-only" role="status" aria-live="polite">{keyboardStatus}</p><div className="stroke-hint"><span className="eyebrow">URUTAN GORESAN {stroke + 1} / {guide.strokes.length}</span><p>{guide.strokes[stroke]}</p><div className="stroke-sequence">{guide.strokes.map((item, itemIndex) => <button key={itemIndex} className={stroke === itemIndex ? "stroke-step current" : "stroke-step"} aria-pressed={stroke === itemIndex} onClick={() => setStroke(itemIndex)} aria-label={"Petunjuk goresan " + (itemIndex + 1)}>{itemIndex + 1}</button>)}</div><button className="text-button" onClick={advanceStroke}>Petunjuk berikutnya</button></div>
    </section>
  </div>;
}
