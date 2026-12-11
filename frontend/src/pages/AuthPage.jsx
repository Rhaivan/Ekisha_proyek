import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, TrainFront } from "lucide-react";
import { authenticate, registerAccount } from "../lib/auth.js";
import { useAppStore } from "../store/useAppStore.js";
export default function AuthPage({ mode = "login" }) {
  const isRegister = mode === "register";
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const setUser = useAppStore((state) => state.setUser);
  const user = useAppStore((state) => state.user);
  const navigate = useNavigate();
  const location = useLocation();
  if (user) return <Navigate to={user.role === "admin" ? "/admin" : user.onboardingComplete ? "/dashboard" : "/onboarding"} replace />;
  async function submit(event) {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const account = isRegister ? await registerAccount(form) : await authenticate(form);
      setUser(account);
      navigate(account.role === "admin" ? "/admin" : account.onboardingComplete ? "/dashboard" : "/onboarding", { replace: true });
    } catch (caught) { setError(caught.message || "Terjadi kendala. Coba lagi."); }
    finally { setBusy(false); }
  }
  const change = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));
  return <main className="auth-wrap"><Link to="/" className="back-link"><ArrowLeft size={15} /> Kembali ke stasiun</Link>
    <section className="auth-panel"><div className="auth-heading"><span className="brand-mark"><TrainFront size={19} /></span><span className="eyebrow">LOKET EKISHA · {isRegister ? "TIKET BARU" : "AKSES PENUMPANG"}</span></div>
      <h1>{isRegister ? "Pesan perjalananmu." : "Selamat datang kembali."}</h1><p>{isRegister ? "Buat akun lokal untuk menyimpan progres belajar." : "Masuk untuk melanjutkan perjalanan Bahasa Jepang."}</p>
      <form onSubmit={submit} className="auth-form">
        {isRegister && <label className="field"><span>Nama panggilan</span><input value={form.name} onChange={change("name")} autoComplete="name" required maxLength={48} placeholder="Nama kamu" /></label>}
        <label className="field"><span>Email</span><input type="email" value={form.email} onChange={change("email")} autoComplete="email" required placeholder="nama@email.com" /></label>
        <label className="field"><span>Kata sandi</span><input type="password" value={form.password} onChange={change("password")} autoComplete={isRegister ? "new-password" : "current-password"} required minLength={isRegister ? 8 : undefined} placeholder={isRegister ? "Minimal 8 karakter" : "Kata sandi"} /></label>
        {isRegister && <p className="local-note">Pendaftaran membuat akun pelajar. Akses admin demo disediakan terpisah untuk pengembangan lokal.</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="btn auth-submit" disabled={busy} aria-busy={busy}>{busy ? "Memeriksa tiket…" : isRegister ? "Buat tiket akun" : "Masuk ke peron"}</button>
      </form>
      <p className="auth-switch">{isRegister ? "Sudah punya akun?" : "Belum punya tiket?"} <Link to={isRegister ? "/login" : "/register"}>{isRegister ? "Masuk" : "Daftar"}</Link></p>
      <p className="local-note">Akun disimpan pada browser ini. Gunakan hanya data demo; autentikasi localStorage bukan perlindungan produksi.</p>
    </section>
  </main>;
}
