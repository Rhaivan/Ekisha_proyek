import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Activity, ArrowDown, ArrowUp, Download, FileJson, LayoutDashboard, Search, Settings, Shield, Trash2, Upload, Users } from "lucide-react";
import { useAppStore } from "../store/useAppStore.js";

function readAccounts() {
  try { return JSON.parse(localStorage.getItem("ekisha-local-users") || "[]"); } catch { return []; }
}
function saveDownload(name, body, type) {
  const blob = new Blob([body], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url; anchor.download = name; anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function parseCsv(text) {
  const lines = text.trim().split(/\r?\n/);
  const headers = lines.shift().split(",").map((cell) => cell.trim());
  return lines.map((line) => {
    const values = line.match(/("(?:[^"]|"")*"|[^,]*)(,|$)/g)?.map((part) => part.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"')) || [];
    return Object.fromEntries(headers.map((key, index) => [key, values[index] || ""]));
  });
}
function makeId(prefix) { return prefix + "-" + Math.random().toString(36).slice(2, 8); }
export default function AdminPage({ section = "overview" }) {
  const currentUser = useAppStore((state) => state.user);
  const materials = useAppStore((state) => state.contentMaterials);
  const scenarios = useAppStore((state) => state.contentScenarios);
  const levels = useAppStore((state) => state.contentLevels);
  const questions = useAppStore((state) => state.quizQuestions);
  const gameConfigs = useAppStore((state) => state.gameConfigs);
  const gamification = useAppStore((state) => state.gamification);
  const site = useAppStore((state) => state.siteSettings);
  const logs = useAppStore((state) => state.adminLogs);
  const state = useAppStore();
  const saveMaterial = useAppStore((s) => s.saveMaterial);
  const deleteMaterial = useAppStore((s) => s.deleteMaterial);
  const reorderMaterials = useAppStore((s) => s.reorderMaterials);
  const saveScenario = useAppStore((s) => s.saveScenario);
  const deleteScenario = useAppStore((s) => s.deleteScenario);
  const saveQuestion = useAppStore((s) => s.saveQuizQuestion);
  const deleteQuestion = useAppStore((s) => s.deleteQuizQuestion);
  const setGameConfig = useAppStore((s) => s.setGameConfig);
  const setGamification = useAppStore((s) => s.setGamification);
  const setBadgeDefinitions = useAppStore((s) => s.setBadgeDefinitions);
  const badgeDefinitions = useAppStore((s) => s.badgeDefinitions);
  const setSite = useAppStore((s) => s.setSiteSettings);
  const addLog = useAppStore((s) => s.addAdminLog);
  const [accounts, setAccounts] = useState(readAccounts);
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [jsonText, setJsonText] = useState("");
  const [questionDraft, setQuestionDraft] = useState(null);
  const [levelDraft, setLevelDraft] = useState("");
  const [badgeJson, setBadgeJson] = useState(() => JSON.stringify(useAppStore.getState().badgeDefinitions, null, 2));
  const [profileView, setProfileView] = useState(null);
  const fileRef = useRef(null);

  function log(action, target) {
    addLog({ actor: currentUser?.name || "Admin", action, target });
    setNotice("Perubahan tersimpan di browser ini.");
  }
  function changeAccount(id, patch) {
    const next = accounts.map((account) => account.id === id ? { ...account, ...patch } : account);
    setAccounts(next); localStorage.setItem("ekisha-local-users", JSON.stringify(next));
    log("Ubah akun", id);
  }
  const filteredAccounts = accounts.filter((account) => {
    const match = (account.name + " " + account.email).toLowerCase().includes(search.toLowerCase());
    return match && (filter === "all" || filter === "admin" && account.role === "admin" || filter === "user" && account.role === "user" || filter === "blocked" && account.blocked);
  });
  const since = Date.now() - 7 * 86400000;
  const activeUsers = accounts.filter((account) => account.lastActiveAt && Date.now() - new Date(account.lastActiveAt).getTime() < 7 * 86400000).length;
  const newUsers = accounts.filter((account) => account.createdAt && new Date(account.createdAt).getTime() >= since).length;
  const avgMinutes = accounts.length ? Math.round(accounts.reduce((total, account) => total + (account.studyMinutes || 0), 0) / Math.max(1, accounts.length)) : 0;
  const completedIds = accounts.flatMap((account) => account.progress?.completed || (account.id === currentUser?.id ? state.completed : []));
  const popular = materials.map((item) => ({ ...item, count: completedIds.filter((id) => id === item.id).length })).sort((a, b) => b.count - a.count)[0];
  const weekly = state.weeklyWeek ? Object.entries(state.weeklyScores).sort((a, b) => b[1] - a[1]) : [];
  const chartValues = weekly.length ? weekly.slice(0, 7).map(([, value]) => value) : [0, 0, 0, 0, 0, 0, 0];
  function createMaterial() {
    const draft = { id: makeId("materi"), level: levels[0] || "Pemula", type: "kosakata", code: "N-NEW", title: "", japanese: "", route: "MIDORI", duration: 5, description: "", words: [] };
    setEditing(draft); setJsonText(JSON.stringify(draft, null, 2));
  }
  function saveMaterialJson() {
    try { const parsed = JSON.parse(jsonText); if (!parsed.id || !parsed.title || !parsed.type) throw new Error("id, title, dan type wajib ada."); saveMaterial(parsed); setEditing(null); log("Simpan materi", parsed.title); }
    catch (error) { setNotice("JSON materi belum valid: " + error.message); }
  }
  function createScenario() {
    const draft = { id: makeId("skenario"), title: "Skenario baru", location: "Lokasi", start: "mulai", nodes: { mulai: { speaker: "Petugas", japanese: "", romaji: "", meaning: "", choices: [] } } };
    setSelected({ kind: "scenario", id: draft.id }); setJsonText(JSON.stringify(draft, null, 2));
  }
  function saveScenarioJson() {
    try { const parsed = JSON.parse(jsonText); if (!parsed.id || !parsed.nodes) throw new Error("id dan nodes wajib ada."); saveScenario(parsed); setSelected(null); log("Simpan skenario", parsed.title); }
    catch (error) { setNotice("JSON skenario belum valid: " + error.message); }
  }
  function importFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = file.name.toLowerCase().endsWith(".csv") ? parseCsv(String(reader.result)) : JSON.parse(String(reader.result));
        const list = Array.isArray(parsed) ? parsed : parsed.materials;
        if (!Array.isArray(list)) throw new Error("Berkas harus berupa array JSON atau CSV materi.");
        list.forEach((item) => saveMaterial({ ...item, duration: Number(item.duration) || 5 }));
        log("Import materi", file.name); setNotice(list.length + " materi berhasil diimpor.");
      } catch (error) { setNotice("Gagal mengimpor: " + error.message); }
    };
    reader.readAsText(file);
  }
  function moveMaterial(index, delta) {
    const target = index + delta; if (target < 0 || target >= materials.length) return;
    const next = [...materials]; [next[index], next[target]] = [next[target], next[index]];
    reorderMaterials(next); log("Atur urutan materi", next[target].title);
  }
  function saveQuestionDraft() {
    try {
      const question = { ...questionDraft, options: questionDraft.optionsText.split("|").map((v) => v.trim()).filter(Boolean), answer: Number(questionDraft.answer), xp: Number(questionDraft.xp) };
      delete question.optionsText; saveQuestion(question); setQuestionDraft(null); log("Simpan soal kuis", question.prompt);
    } catch { setNotice("Periksa kembali isi soal."); }
  }
  function updateSite(field, value) { setSite({ [field]: value }); }
  function updateGamification(field, value) {
    const path = field.split(".");
    if (path[0] === "dailyMissionXp") setGamification({ dailyMissionXp: { ...gamification.dailyMissionXp, [path[1]]: Number(value) } });
    else if (path[0] === "missionTargets") setGamification({ missionTargets: { ...gamification.missionTargets, [path[1]]: Number(value) } });
    else setGamification({ [field]: Number(value) });
  }
  function exportReport(format) {
    const safeUsers = accounts.map(({ id, name, email, role, createdAt, blocked, active, studyMinutes }) => ({ id, name, email, role, createdAt, blocked: !!blocked, active: active !== false, studyMinutes: studyMinutes || 0 }));
    const report = { generatedAt: new Date().toISOString(), users: safeUsers, progress: { xp: state.xp, streak: state.streak, completed: state.completed, weeklyScores: state.weeklyScores }, adminLogs: logs };
    if (format === "json") saveDownload("ekisha-report.json", JSON.stringify(report, null, 2), "application/json");
    else {
      const rows = [["id","name","email","role","active","blocked","studyMinutes"], ...safeUsers.map((u) => [u.id,u.name,u.email,u.role,u.active,u.blocked,u.studyMinutes])];
      const csv = rows.map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\n");
      saveDownload("ekisha-users.csv", csv, "text/csv");
    }
    log("Unduh laporan", format);
  }
  function sectionTitle() {
    return ({ overview: "Ringkasan stasiun", users: "Penumpang", content: "Materi & jalur", assessment: "Kuis & permainan", gamification: "Gamifikasi", settings: "Pengaturan web", reports: "Laporan & log" })[section] || "Ruang kondektur";
  }

  return <div className="admin-console">
    <header className="admin-page-heading"><div><span className="eyebrow">RUANG KONDEKTUR / {section.toUpperCase()}</span><h1>{sectionTitle()}</h1></div>{notice && <span role="status" className="admin-notice">{notice}</span>}</header>
    {section === "overview" && <section>
      <div className="admin-metrics"><article><Users /><span>USER AKTIF · 7 HARI</span><strong>{activeUsers}</strong></article><article><Activity /><span>USER BARU · 7 HARI</span><strong>{newUsers}</strong></article><article><Activity /><span>RATA-RATA WAKTU BELAJAR</span><strong>{avgMinutes}<small> menit</small></strong></article><article><LayoutDashboard /><span>MATERI TERATAS</span><strong className="metric-title">{popular?.title || "—"}</strong><small>{popular?.count || 0} penyelesaian tercatat</small></article></div>
      <div className="admin-overview-grid"><article className="admin-panel"><span className="eyebrow">AKTIVITAS XP MINGGU INI</span><h2>Grafik aktivitas</h2><div className="admin-chart">{chartValues.map((value, index) => <div key={index} title={value + " XP"}><span style={{ height: Math.max(6, Math.min(100, value * 5)) + "%" }} /><small>{weekly[index] ? (accounts.find((account) => account.id === weekly[index][0])?.name || "Penumpang") : "—"}</small></div>)}</div></article><article className="admin-panel"><span className="eyebrow">KONDISI PERON</span><h2>Ringkasan sistem</h2><p>{materials.length} materi · {scenarios.length} skenario · {questions.length} soal aktif</p><p>{accounts.length} akun lokal · {logs.length} aktivitas admin</p><Link to="/admin/reports">Buka laporan <Download size={14} /></Link></article></div>
    </section>}
    {section === "users" && <section className="admin-panel"><div className="admin-toolbar"><label className="admin-search"><Search size={15} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Cari nama atau email" /></label><select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="all">Semua role/status</option><option value="user">Pelajar</option><option value="admin">Admin</option><option value="blocked">Diblokir</option></select></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Penumpang</th><th>Daftar</th><th>Role</th><th>Status</th><th>Progres</th><th>Aksi</th></tr></thead><tbody>{filteredAccounts.map((account) => { const own = account.id === currentUser?.id; return <tr key={account.id}><td><strong>{account.name}</strong><small>{account.email}</small></td><td>{account.createdAt ? new Date(account.createdAt).toLocaleDateString("id-ID") : "—"}</td><td><select disabled={own} value={account.role} onChange={(e) => changeAccount(account.id, { role: e.target.value })}><option value="user">User</option><option value="admin">Admin</option></select></td><td><span className={account.blocked || account.active === false ? "status-pill inactive" : "status-pill"}>{account.blocked || account.active === false ? "Diblokir" : "Aktif"}</span></td><td><button className="text-action" onClick={() => setProfileView(account)}>Lihat progres</button></td><td><button className="text-action" disabled={own} onClick={() => changeAccount(account.id, { blocked: !account.blocked })}>{account.blocked ? "Aktifkan" : "Blokir"}</button></td></tr>; })}</tbody></table>{!filteredAccounts.length && <p className="admin-empty">Belum ada akun yang cocok.</p>}</div>
      {profileView && <div className="admin-modal-shade"><section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-profile-title"><button type="button" className="modal-x" aria-label="Tutup detail progres" onClick={() => setProfileView(null)}>Tutup</button><span className="eyebrow">KARTU PENUMPANG</span><h2 id="admin-profile-title">{profileView.name}</h2><p>{profileView.email} · {profileView.role}</p><p>Waktu belajar tercatat: {profileView.studyMinutes || 0} menit</p>{profileView.id === currentUser?.id ? <p>{state.xp} XP · streak {state.streak} · {state.completed.length} materi selesai</p> : <p>{profileView.progress ? profileView.progress.xp + " XP · streak " + profileView.progress.streak + " · " + profileView.progress.completed.length + " materi selesai" : "Belum ada snapshot progres untuk akun ini."}</p>}</section></div>}
    </section>}
    {section === "content" && <section className="admin-panel"><div className="admin-toolbar"><div><button className="admin-button" onClick={createMaterial}>+ Materi baru</button><button className="admin-button secondary" onClick={createScenario}>+ Skenario</button><button className="admin-button secondary" onClick={() => fileRef.current?.click()}><Upload size={14} /> Import CSV/JSON</button><input ref={fileRef} type="file" accept=".csv,.json" hidden onChange={(e) => importFile(e.target.files?.[0])} /></div><div><button className="admin-button secondary" onClick={() => saveDownload("ekisha-materials.json", JSON.stringify(materials, null, 2), "application/json")}><FileJson size={14} /> Export JSON</button><button className="admin-button secondary" onClick={() => saveDownload("ekisha-materials.csv", ["id,title,type,level,code,route,duration,description", ...materials.map((m) => [m.id,m.title,m.type,m.level,m.code,m.route,m.duration,m.description].map((x) => '"' + String(x || "").replace(/"/g,'""') + '"').join(","))].join("\n"), "text/csv")}><Download size={14} /> CSV</button></div></div>
      <div className="level-editor"><span className="eyebrow">LEVEL BELAJAR</span>{levels.map((level) => <span className="level-chip" key={level}>{level}<button type="button" aria-label={"Hapus level " + level} onClick={() => { const next = levels.filter((item) => item !== level); useAppStore.getState().setContentLevels(next); log("Hapus level", level); }}>×</button></span>)}<input value={levelDraft} onChange={(e) => setLevelDraft(e.target.value)} placeholder="Tambah level" /><button onClick={() => { if (levelDraft.trim() && !levels.includes(levelDraft.trim())) { useAppStore.getState().setContentLevels([...levels, levelDraft.trim()]); log("Tambah level", levelDraft); setLevelDraft(""); } }}>Tambah</button></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Urut</th><th>Materi / bab</th><th>Kategori</th><th>Level</th><th>Aksi</th></tr></thead><tbody>{materials.map((item,index) => <tr key={item.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain",String(index))} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const from=Number(e.dataTransfer.getData("text/plain")); const next=[...materials]; const [moved]=next.splice(from,1); next.splice(index,0,moved); reorderMaterials(next); log("Drag urutan materi",moved.title); }}><td><button type="button" className="order-button" aria-label={"Pindahkan " + item.title + " ke atas"} disabled={index === 0} onClick={() => { if(index>0){const next=[...materials];[next[index-1],next[index]]=[next[index],next[index-1]];reorderMaterials(next);} }}><ArrowUp size={13}/></button><button type="button" className="order-button" aria-label={"Pindahkan " + item.title + " ke bawah"} disabled={index === materials.length - 1} onClick={() => { if(index<materials.length-1){const next=[...materials];[next[index+1],next[index]]=[next[index],next[index+1]];reorderMaterials(next);} }}><ArrowDown size={13}/></button></td><td><strong>{item.title}</strong><small>{item.id} · {item.japanese}</small></td><td>{item.type}</td><td>{item.level}</td><td><button className="text-action" onClick={() => { setEditing(item); setJsonText(JSON.stringify(item,null,2)); }}>Edit JSON</button><button className="text-action danger" onClick={() => { deleteMaterial(item.id); log("Hapus materi",item.title); }}>Hapus</button></td></tr>)}</tbody></table></div>
      {editing && <div className="admin-modal-shade"><section className="admin-modal wide" role="dialog" aria-modal="true" aria-labelledby="admin-material-title"><button type="button" className="modal-x" aria-label="Tutup editor materi" onClick={() => setEditing(null)}>Tutup</button><span className="eyebrow">CRUD MATERI · {editing.id}</span><h2 id="admin-material-title">Edit struktur lengkap materi</h2><p>Gunakan JSON valid. Properti words, characters, grammar, dan example ikut tersimpan dan dipakai halaman user.</p><textarea rows="18" value={jsonText} onChange={(e) => setJsonText(e.target.value)} /><button className="admin-button" onClick={saveMaterialJson}>Simpan materi</button></section></div>}
      {selected?.kind === "scenario" && <div className="admin-modal-shade"><section className="admin-modal wide"><button className="modal-x" onClick={() => setSelected(null)}>Tutup</button><span className="eyebrow">CRUD SKENARIO BERCABANG</span><h2>JSON node dan pilihan</h2><textarea rows="18" value={jsonText} onChange={(e) => setJsonText(e.target.value)} /><button className="admin-button" onClick={saveScenarioJson}>Simpan skenario</button><p>Daftar: {scenarios.map((item) => <button className="text-action" key={item.id} onClick={() => { setSelected({kind:"scenario",id:item.id}); setJsonText(JSON.stringify(item,null,2)); }}>{item.title}</button>)}</p>{scenarios.some((item) => item.id === selected.id) && <button className="text-action danger" onClick={() => { deleteScenario(selected.id); setSelected(null); log("Hapus skenario",selected.id); }}>Hapus skenario aktif</button>}</section></div>}
    </section>}
    {section === "assessment" && <section className="admin-overview-grid"><article className="admin-panel"><div className="section-heading"><div><span className="eyebrow">BANK SOAL</span><h2>Kuis placement</h2></div><button className="admin-button" onClick={() => setQuestionDraft({id:makeId("q"),prompt:"",optionsText:"Pilihan A | Pilihan B | Pilihan C",answer:0,difficulty:"mudah",xp:5})}>Tambah soal</button></div>
      {questions.map((q) => <div className="admin-question" key={q.id}><div><strong>{q.prompt}</strong><small>{q.difficulty} · {q.xp} XP · jawaban {q.answer+1}</small></div><button className="text-action" onClick={() => setQuestionDraft({...q,optionsText:q.options.join(" | ")})}>Edit</button><button className="text-action danger" onClick={() => {deleteQuestion(q.id);log("Hapus soal",q.prompt);}}>Hapus</button></div>)}
      {questionDraft && <div className="admin-form"><label>Pertanyaan<input value={questionDraft.prompt} onChange={(e)=>setQuestionDraft({...questionDraft,prompt:e.target.value})}/></label><label>Opsi dipisah tanda |<input value={questionDraft.optionsText} onChange={(e)=>setQuestionDraft({...questionDraft,optionsText:e.target.value})}/></label><label>Indeks jawaban benar (mulai 0)<input type="number" min="0" value={questionDraft.answer} onChange={(e)=>setQuestionDraft({...questionDraft,answer:e.target.value})}/></label><label>Kesulitan<select value={questionDraft.difficulty} onChange={(e)=>setQuestionDraft({...questionDraft,difficulty:e.target.value})}><option>mudah</option><option>sedang</option><option>sulit</option></select></label><label>Bobot XP<input type="number" value={questionDraft.xp} onChange={(e)=>setQuestionDraft({...questionDraft,xp:e.target.value})}/></label><button className="admin-button" onClick={saveQuestionDraft}>Simpan soal</button></div>}
    </article><article className="admin-panel"><span className="eyebrow">KONFIGURASI PERMAINAN</span><h2>Tingkat & bobot XP</h2>{Object.entries(gameConfigs).map(([id,config])=><div className="game-config-row" key={id}><strong>{id}</strong><select value={config.difficulty} onChange={(e)=>{setGameConfig(id,{...config,difficulty:e.target.value});log("Ubah kesulitan game",id);}}><option>mudah</option><option>sedang</option><option>sulit</option></select><label>×<input type="number" min="0.1" max="10" step="0.1" value={config.xpMultiplier} onChange={(e)=>setGameConfig(id,{...config,xpMultiplier:Number(e.target.value)})} onBlur={()=>log("Ubah bobot XP game",id)}/></label></div>)}</article></section>}
    {section === "gamification" && <section className="admin-panel"><span className="eyebrow">XP · STREAK · MISI</span><h2>Aturan gamifikasi</h2><div className="admin-form two-col"><label>XP per materi<input type="number" value={gamification.lessonXp} onChange={(e)=>{setGamification({lessonXp:Number(e.target.value)});}} onBlur={()=>log("Atur XP materi","lessonXp")}/></label><label>XP per tinjauan SRS<input type="number" value={gamification.reviewXp} onChange={(e)=>setGamification({reviewXp:Number(e.target.value)})} onBlur={()=>log("Atur XP SRS","reviewXp")}/></label><label>Bonus misi: materi<input type="number" value={gamification.dailyMissionXp.lesson} onChange={(e)=>updateGamification("dailyMissionXp.lesson",e.target.value)} onBlur={()=>log("Atur bonus misi","lesson")}/></label><label>Bonus misi: game<input type="number" value={gamification.dailyMissionXp.game} onChange={(e)=>updateGamification("dailyMissionXp.game",e.target.value)} onBlur={()=>log("Atur bonus misi","game")}/></label><label>Bonus misi: SRS<input type="number" value={gamification.dailyMissionXp.review} onChange={(e)=>updateGamification("dailyMissionXp.review",e.target.value)} onBlur={()=>log("Atur bonus misi","review")}/></label><label>Streak grace (hari jeda)<input type="number" min="0" max="2" value={gamification.streakGraceDays || 0} onChange={(e)=>setGamification({streakGraceDays:Number(e.target.value)})} onBlur={()=>log("Ubah aturan streak","grace days")}/></label><label>Misi materi: target<input type="number" min="1" value={gamification.missionTargets.lesson} onChange={(e)=>updateGamification("missionTargets.lesson",e.target.value)} onBlur={()=>log("Ubah target misi","lesson")}/></label><label>Misi game: target<input type="number" min="1" value={gamification.missionTargets.game} onChange={(e)=>updateGamification("missionTargets.game",e.target.value)} onBlur={()=>log("Ubah target misi","game")}/></label><label>Misi SRS: target<input type="number" min="1" value={gamification.missionTargets.review} onChange={(e)=>updateGamification("missionTargets.review",e.target.value)} onBlur={()=>log("Ubah target misi","review")}/></label></div><p className="admin-help">Lencana otomatis dihitung berdasarkan progres di halaman Stempel & Peringkat. Ambang lencana dapat diedit dalam JSON di bawah. Perubahan langsung digunakan koleksi stempel user.</p><label className="badge-json-editor">Aturan lencana (JSON)<textarea rows="14" value={badgeJson} onChange={(e)=>setBadgeJson(e.target.value)}/></label><button className="admin-button" onClick={()=>{try{const parsed=JSON.parse(badgeJson);if(!Array.isArray(parsed))throw new Error("Harus berupa array");setBadgeDefinitions(parsed);log("Ubah definisi lencana",parsed.length+" badges");}catch(error){setNotice("JSON lencana belum valid: "+error.message);}}}>Simpan lencana</button></section>}
    {section === "settings" && <section className="admin-panel"><span className="eyebrow">IDENTITAS STASIUN</span><h2>Pengaturan web & SEO</h2><div className="admin-form two-col"><label>Nama situs<input value={site.siteName} onChange={(e)=>updateSite("siteName",e.target.value)}/></label><label>Teks logo<input value={site.logoText} onChange={(e)=>updateSite("logoText",e.target.value)}/></label><label>Warna aksen<input type="color" value={site.primaryColor} onChange={(e)=>updateSite("primaryColor",e.target.value)}/></label><label>Headline landing (pisahkan baris dengan |)<input value={site.landingHeadline} onChange={(e)=>updateSite("landingHeadline",e.target.value)}/></label><label className="full">Teks landing<textarea rows="3" value={site.landingText} onChange={(e)=>updateSite("landingText",e.target.value)}/></label><label>SEO title<input value={site.seoTitle} onChange={(e)=>updateSite("seoTitle",e.target.value)}/></label><label>SEO description<input value={site.seoDescription} onChange={(e)=>updateSite("seoDescription",e.target.value)}/></label><label className="full">Banner pengumuman<input value={site.announcement} onChange={(e)=>updateSite("announcement",e.target.value)} placeholder="Kosongkan untuk menyembunyikan banner"/></label><label className="toggle-setting"><input type="checkbox" checked={site.maintenance} onChange={(e)=>{updateSite("maintenance",e.target.checked);log("Ubah mode maintenance",String(e.target.checked));}}/> Aktifkan mode maintenance untuk user</label></div><p className="admin-help">Perubahan tersimpan otomatis dan diterapkan pada tampilan user tanpa publikasi ulang.</p></section>}
    {section === "reports" && <section className="admin-overview-grid"><article className="admin-panel"><span className="eyebrow">EKSPOR DATA</span><h2>Laporan progres</h2><p>Unduh daftar akun yang disanitasi, ringkasan progres, XP mingguan, dan log admin. Kata sandi tidak disertakan.</p><div className="report-actions"><button className="admin-button" onClick={()=>exportReport("json")}><FileJson size={15}/> Unduh JSON</button><button className="admin-button secondary" onClick={()=>exportReport("csv")}><Download size={15}/> Unduh CSV user</button></div></article><article className="admin-panel"><span className="eyebrow">AUDIT TRAIL</span><h2>Log aktivitas admin</h2><div className="log-list">{logs.length ? logs.map((entry,index)=><div key={index}><b>{entry.action}</b><span>{entry.target}</span><small>{entry.actor} · {new Date(entry.at).toLocaleString("id-ID")}</small></div>) : <p>Belum ada perubahan admin.</p>}</div></article></section>}
  </div>;
}




