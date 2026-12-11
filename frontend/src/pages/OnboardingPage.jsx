import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, TrainFront } from "lucide-react";
import { useAppStore } from "../store/useAppStore.js";
export default function OnboardingPage() {
  const allQuestions = useAppStore((state) => state.quizQuestions);
  const placementIds = ["hira-dasar", "kanji-angka", "partikel-wa-ga", "kata-kerja-masu", "kata-sifat"];
  const selectedQuestions = placementIds.map((id) => allQuestions.find((question) => question.quizSetId === id)).filter(Boolean);
  const questions = selectedQuestions.length === placementIds.length ? selectedQuestions : allQuestions.slice(0, 5);
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState([]);
  const user = useAppStore((state) => state.user);
  const complete = useAppStore((state) => state.completeOnboarding);
  const navigate = useNavigate();
  const score = answers.reduce((total, answer, index) => total + (answer === questions[index].answer ? 1 : 0), 0);
  const levels = useAppStore((state) => state.contentLevels);
  const level = score >= 3 ? (levels[1] || "N5") : (levels[0] || "Pemula");
  function finish() { const reward = answers.reduce((total, answer, index) => total + (answer === questions[index].answer ? Number(questions[index].xp || 0) : 0), 0); complete(level, reward); navigate("/dashboard", { replace: true }); }
  if (!user) return null;
  return <main className="onboarding-wrap"><section className="onboarding-card">
    <span className="eyebrow"><TrainFront size={13} /> LOKET INFORMASI · PENUMPANG BARU</span>
    {step < 0 ? <><span className="onboarding-stamp">はじめて</span><h1>Perjalanan dimulai dari stasiunmu.</h1><p>Hai, {user.name}. Tes singkat ini memeriksa dasar hiragana, kosakata, dan kalimat agar kami bisa memilih titik mulai yang nyaman.</p><div className="onboarding-facts"><span>05 soal ringan</span><span>± 2 menit</span><span>Bisa diulang</span></div><button className="btn" onClick={() => setStep(0)}>Mulai tes penempatan <ArrowRight size={16} /></button><button className="text-button" onClick={() => { complete("Pemula"); navigate("/dashboard"); }}>Lewati, mulai dari pemula</button></> :
    step < questions.length ? <><span className="eyebrow">SOAL {step + 1} / {questions.length}</span><h1>{questions[step].prompt}</h1><div className="quiz-options">{questions[step].options.map((option, index) => <button key={option} onClick={() => { setAnswers((current) => [...current.slice(0, step), index]); setStep(step + 1); }}>{option}<ArrowRight size={15} /></button>)}</div><div className="quiz-track"><span style={{ width: ((step + 1) / questions.length * 100) + "%" }} /></div></> :
    <><span className="eyebrow">PENEMPATAN SELESAI</span><span className="placement-stamp">{level === "N5" ? "N5" : "START"}</span><h1>{level === "N5" ? "Kamu siap di jalur N5." : "Mulai santai dari dasar."}</h1><p>Hasil {score}/{questions.length}. Tes dasar ini menempatkan skor tertinggi di N5; kamu bisa mengubah jalur kapan saja dari profil belajar.</p><button className="btn" onClick={finish}>Lihat peta perjalanan <ArrowRight size={16} /></button></>}
  </section></main>;
}


