import { Component, lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAppStore } from "./store/useAppStore.js";
import MainLayout from "./layouts/MainLayout.jsx";
import AdminLayout from "./layouts/AdminLayout.jsx";
import RequireAuth from "./components/RequireAuth.jsx";

const LandingPage = lazy(() => import("./pages/LandingPage.jsx"));
const AuthPage = lazy(() => import("./pages/AuthPage.jsx"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const MaterialsPage = lazy(() => import("./pages/MaterialsPage.jsx").then((module) => ({ default: module.MaterialsPage })));
const MaterialDetailPage = lazy(() => import("./pages/MaterialsPage.jsx").then((module) => ({ default: module.MaterialDetailPage })));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx"));
const SettingsPage = lazy(() => import("./pages/SettingsPage.jsx"));
const FlashcardsPage = lazy(() => import("./pages/FlashcardsPage.jsx"));
const KanaMnemonicPage = lazy(() => import("./pages/KanaMnemonicPage.jsx"));
const StrokePracticePage = lazy(() => import("./pages/StrokePracticePage.jsx"));
const GamesPage = lazy(() => import("./pages/GamesPage.jsx"));
const ConversationPage = lazy(() => import("./pages/ConversationPage.jsx"));
const ConversationListPage = lazy(() => import("./pages/ConversationListPage.jsx"));
const ProgressPage = lazy(() => import("./pages/ProgressPage.jsx"));
const MistakesPage = lazy(() => import("./pages/MistakesPage.jsx"));

class RouteErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() {
    if (this.state.failed) return <main className="route-error" role="alert"><span className="eyebrow">GANGGUAN DI PERON</span><h1>Halaman ini belum bisa dibuka.</h1><p>Muat ulang halaman. Jika masalah berulang, kembali ke beranda.</p><div><button type="button" className="btn" onClick={() => window.location.reload()}>Muat ulang</button><a className="btn btn-outline" href="/">Ke beranda</a></div></main>;
    return this.props.children;
  }
}
function StudentOnly({ children }) {
  const user = useAppStore((state) => state.user);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === "admin") return <Navigate to="/admin" replace />;
  if (!user.onboardingComplete) return <Navigate to="/onboarding" replace />;
  return children;
}
function RouteLoading() {
  return <div className="route-loading" role="status" aria-live="polite" aria-busy="true"><span className="route-loading-mark" aria-hidden="true">駅</span><span>Menyiapkan peron…</span></div>;
}
function RouteTree() {
  const location = useLocation();
  return <RouteErrorBoundary key={location.pathname}><Suspense fallback={<RouteLoading />}><Routes>
    <Route element={<MainLayout />}>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/onboarding" element={<RequireAuth><OnboardingPage /></RequireAuth>} />
      <Route path="/dashboard" element={<StudentOnly><DashboardPage /></StudentOnly>} />
      <Route path="/materi" element={<StudentOnly><MaterialsPage /></StudentOnly>} />
      <Route path="/materi/:id" element={<StudentOnly><MaterialDetailPage /></StudentOnly>} />
      <Route path="/profil" element={<StudentOnly><ProfilePage /></StudentOnly>} />
      <Route path="/pengaturan" element={<StudentOnly><SettingsPage /></StudentOnly>} />
      <Route path="/latihan/flashcard" element={<StudentOnly><FlashcardsPage /></StudentOnly>} />
      <Route path="/latihan/mnemonik-kana" element={<StudentOnly><KanaMnemonicPage /></StudentOnly>} />
      <Route path="/latihan/goresan" element={<StudentOnly><StrokePracticePage /></StudentOnly>} />
      <Route path="/game/:gameId" element={<StudentOnly><GamesPage /></StudentOnly>} />
      <Route path="/percakapan" element={<StudentOnly><ConversationListPage /></StudentOnly>} />
      <Route path="/percakapan/:scenarioId" element={<StudentOnly><ConversationPage /></StudentOnly>} />
      <Route path="/progres" element={<StudentOnly><ProgressPage /></StudentOnly>} />
      <Route path="/catatan-kesalahan" element={<StudentOnly><MistakesPage /></StudentOnly>} />
    </Route>
    <Route path="/admin" element={<RequireAuth role="admin"><AdminLayout /></RequireAuth>}>
      <Route index element={<AdminPage section="overview" />} />
      <Route path="users" element={<AdminPage section="users" />} />
      <Route path="content" element={<AdminPage section="content" />} />
      <Route path="assessment" element={<AdminPage section="assessment" />} />
      <Route path="gamification" element={<AdminPage section="gamification" />} />
      <Route path="settings" element={<AdminPage section="settings" />} />
      <Route path="reports" element={<AdminPage section="reports" />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></Suspense></RouteErrorBoundary>;
}
export default function App() { return <RouteTree />; }
