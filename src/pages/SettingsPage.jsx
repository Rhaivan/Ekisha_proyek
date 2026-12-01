import { ThemeToggle } from "../components/UI.jsx";
import { useAppStore } from "../store/useAppStore.js";
export default function SettingsPage() {
  const settings = useAppStore((state) => state.settings);
  const updateSettings = useAppStore((state) => state.updateSettings);
  return <div className="user-page"><div className="page-title"><span className="eyebrow">PREFERENSI PENUMPANG</span><h1>Pengaturan</h1><p>Sesuaikan papan dan ritme perjalanan belajarmu.</p></div><section className="settings-panel">
    <h2>Tampilan stasiun</h2><div className="setting-row"><span><strong>Tema perjalanan</strong><small>Siang hari atau suasana kereta malam.</small></span><ThemeToggle /></div>
    <h2>Tampilan materi</h2><label className="setting-row"><span><strong>Tampilkan furigana</strong><small>Bantuan cara baca Jepang untuk kanji.</small></span><input type="checkbox" checked={settings.furigana} onChange={(event) => updateSettings({ furigana: event.target.checked })} /></label>
    <label className="setting-row"><span><strong>Tampilkan romaji</strong><small>Transliterasi latin untuk latihan awal.</small></span><input type="checkbox" checked={settings.romaji} onChange={(event) => updateSettings({ romaji: event.target.checked })} /></label>
    <h2>Target belajar</h2><label className="field goal-field"><span>Target harian dalam menit</span><select value={settings.dailyGoal} onChange={(event) => updateSettings({ dailyGoal: Number(event.target.value) })}><option value="5">5 menit · santai</option><option value="15">15 menit · reguler</option><option value="30">30 menit · intensif</option><option value="45">45 menit · ekspres</option></select></label>
    <p className="settings-saved" role="status">Perubahan disimpan otomatis di browser ini.</p>
  </section></div>;
}
