import { create } from "zustand";
import { persist } from "zustand/middleware";
import materialsSeed from "../data/materials.json";
import scenarioData from "../data/skenario-percakapan.json";
import quizData from "../data/kuis.json";
import { buildCurriculumIndex } from "../data/curriculumAdapter.js";
const scenariosSeed = scenarioData.scenarios;
const curriculumSeed = buildCurriculumIndex();
const quizSeed = quizData.sets.flatMap((quizSet) => quizSet.questions.map((question) => ({ ...question, quizSetId: quizSet.id, quizSetTitle: quizSet.title })));
function todayKey() {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}
function weekKey() {
  const now = new Date();
  const day = (now.getDay() + 6) % 7;
  now.setDate(now.getDate() - day);
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}
function activityUpdate(state) {
  const today = todayKey();
  try {
    const records = JSON.parse(localStorage.getItem("ekisha-local-users") || "[]");
    const snapshot = { xp: state.xp, streak: state.streak, completed: state.completed, gameStats: state.gameStats, studyMinutes: records.find((item) => item.id === state.user?.id)?.studyMinutes || 0 };
    localStorage.setItem("ekisha-local-users", JSON.stringify(records.map((item) => item.id === state.user?.id ? { ...item, lastActiveAt: new Date().toISOString(), progress: snapshot } : item)));
  } catch {}
  if (state.lastActiveDate === today) return { lastActiveDate: today };
  const previous = state.lastActiveDate ? new Date(state.lastActiveDate + "T00:00:00") : null;
  const current = new Date(today + "T00:00:00");
  const daysSince = previous ? Math.round((current - previous) / 86400000) : Infinity;
  const grace = state.gamification?.streakGraceDays || 0;
  return { lastActiveDate: today, streak: daysSince <= 1 + grace ? state.streak + 1 : 1 };
}
function addWeeklyXp(state, points) {
  const week = weekKey();
  const weeklyScores = state.weeklyWeek === week ? { ...state.weeklyScores } : {};
  weeklyScores[state.user?.id || "guest"] = (weeklyScores[state.user?.id || "guest"] || 0) + points;
  return { weeklyWeek: week, weeklyScores };
}
function incrementDaily(state, key) {
  const today = todayKey();
  const current = state.dailyStats?.date === today ? state.dailyStats : { date: today, lessons: 0, games: 0, reviews: 0 };
  return { dailyStats: { ...current, [key]: current[key] + 1 } };
}
export const useAppStore = create(persist((set) => ({
  user: null, level: null, xp: 0, streak: 0, completed: [], dailyMissions: [], missionDate: "", lastActiveDate: null,
  contentDataVersion: 5, contentMaterials: [...materialsSeed, ...curriculumSeed], contentScenarios: scenariosSeed,

  contentLevels: ["Pemula", "N5", "N4", "N3"],
  badgeDefinitions: [{id:"first-lesson",title:"Tiket Pertama",text:"Selesaikan materi pertama.",condition:"lessons",threshold:1,icon:"ticket"},{id:"first-game",title:"Masuk Arcade",text:"Selesaikan satu mini-game.",condition:"games",threshold:1,icon:"game"},{id:"srs-ten",title:"Kolektor Kana",text:"Tinjau sepuluh kartu SRS.",condition:"reviews",threshold:10,icon:"kana"},{id:"streak-three",title:"Tiga Hari Beruntun",text:"Capai streak tiga hari.",condition:"streak",threshold:3,icon:"streak"},{id:"xp-hundred",title:"Seratus Poin",text:"Kumpulkan 100 XP.",condition:"xp",threshold:100,icon:"xp"},{id:"lightning",title:"Kilat Ekspres",text:"Raih skor 100 di game kilat.",condition:"lightning",threshold:100,icon:"train"}],
  siteSettings: { siteName: "Ekisha", logoText: "駅舎", primaryColor: "#C9432D", landingHeadline: "Naik satu jalur.|Buka dunia baru.", landingText: "Belajar Bahasa Jepang seperti menjelajahi kota dengan kereta.", seoTitle: "Ekisha — Stasiun Belajar Bahasa Jepang", seoDescription: "Belajar Bahasa Jepang di Ekisha.", announcement: "", maintenance: false },
  quizQuestions: quizSeed,
  gameConfigs: { tangkap: { difficulty: "mudah", xpMultiplier: 1 }, pasangan: { difficulty: "mudah", xpMultiplier: 1 }, susun: { difficulty: "sedang", xpMultiplier: 1 }, dengar: { difficulty: "sedang", xpMultiplier: 1 }, kilat: { difficulty: "sulit", xpMultiplier: 1 } },
  gamification: { lessonXp: 20, reviewXp: 2, dailyMissionXp: { lesson: 20, game: 15, review: 25 }, missionTargets: { lesson: 1, game: 1, review: 5 }, streakGraceDays: 0 },
  adminLogs: [],
  reviewProgress: {}, mistakes: {}, gameStats: { games: 0, bestScore: 0, lightningBest: 0 },
  weeklyWeek: "", weeklyScores: {}, dailyStats: { date: "", lessons: 0, games: 0, reviews: 0 },
  settings: { furigana: true, romaji: true, dailyGoal: 15 },
  setUser: (user) => set({ user, level: user?.level || null }),
  logout: () => set({ user: null }),
  completeOnboarding: (level, rewardXp = 0) => set((state) => {
    const user = { ...state.user, level, onboardingComplete: true };
    try {
      const users = JSON.parse(localStorage.getItem("ekisha-local-users") || "[]");
      localStorage.setItem("ekisha-local-users", JSON.stringify(users.map((item) => item.id === user.id ? { ...item, level, onboardingComplete: true } : item)));
    } catch {}
    return { level, user };
  }),
  updateSettings: (settings) => set((state) => ({ settings: { ...state.settings, ...settings } })),

  finishMaterial: (id) => set((state) => state.completed.includes(id) ? {} : ({
    ...activityUpdate(state), ...incrementDaily(state, "lessons"), ...addWeeklyXp(state, state.gamification?.lessonXp ?? 20),
    completed: [...state.completed, id], xp: state.xp + (state.gamification?.lessonXp ?? 20)
  })),
  completeMission: (id, points) => set((state) => {
    const today = todayKey();
    const dailyMissions = state.missionDate === today ? state.dailyMissions : [];
    if (dailyMissions.includes(id)) return {};
    return { ...activityUpdate(state), ...addWeeklyXp(state, points), missionDate: today, dailyMissions: [...dailyMissions, id], xp: state.xp + points };
  }),
  gradeCard: (id, grade) => set((state) => {
    const previous = state.reviewProgress[id] || { intervalDays: 0, repetitions: 0, lapses: 0 };
    const now = Date.now();
    let intervalDays = previous.intervalDays;
    let repetitions = previous.repetitions;
    let lapses = previous.lapses;
    let delay;
    if (grade === "again") { intervalDays = 0; repetitions = 0; lapses += 1; delay = 30 * 1000; }
    else if (grade === "hard") { delay = 10 * 60 * 1000; intervalDays = Math.max(0.007, intervalDays * 1.2); repetitions += 1; }
    else { intervalDays = repetitions === 0 ? 1 : Math.max(1, intervalDays * 2.5); repetitions += 1; delay = intervalDays * 24 * 60 * 60 * 1000; }
    const points = grade === "again" ? 0 : 2;
    const reviewProgress = { ...state.reviewProgress, [id]: { intervalDays, repetitions, lapses, dueAt: now + delay, lastGrade: grade } };
    const mistakes = grade === "again" ? { ...state.mistakes, [id]: { item: id, type: "flashcard", count: (state.mistakes[id]?.count || 0) + 1, lastAt: now } } : state.mistakes;
    return { ...(points ? activityUpdate(state) : {}), ...(points ? incrementDaily(state, "reviews") : {}), ...(points ? addWeeklyXp(state, state.gamification?.reviewXp ?? points) : {}), xp: state.xp + (grade === "again" ? 0 : (state.gamification?.reviewXp ?? points)), reviewProgress, mistakes };
  }),
  resetDueCards: () => set((state) => ({ reviewProgress: Object.fromEntries(Object.entries(state.reviewProgress).map(([id, card]) => [id, { ...card, dueAt: 0 }])) })),
  recordStudyMinute: () => set((state) => {
    try { const records = JSON.parse(localStorage.getItem("ekisha-local-users") || "[]"); localStorage.setItem("ekisha-local-users", JSON.stringify(records.map((item) => item.id === state.user?.id ? { ...item, studyMinutes: (item.studyMinutes || 0) + 1, lastActiveAt: new Date().toISOString() } : item))); } catch {}
    return { ...activityUpdate(state) };
  }),
  saveMaterial: (material) => set((state) => {
    const exists = state.contentMaterials.some((item) => item.id === material.id);
    return { contentMaterials: exists ? state.contentMaterials.map((item) => item.id === material.id ? material : item) : [...state.contentMaterials, material] };
  }),
  deleteMaterial: (id) => set((state) => ({ contentMaterials: state.contentMaterials.filter((item) => item.id !== id) })),
  reorderMaterials: (contentMaterials) => set({ contentMaterials }),
  saveScenario: (scenario) => set((state) => {
    const exists = state.contentScenarios.some((item) => item.id === scenario.id);
    return { contentScenarios: exists ? state.contentScenarios.map((item) => item.id === scenario.id ? scenario : item) : [...state.contentScenarios, scenario] };
  }),
  deleteScenario: (id) => set((state) => ({ contentScenarios: state.contentScenarios.filter((item) => item.id !== id) })),
  saveQuizQuestion: (question) => set((state) => {
    const exists = state.quizQuestions.some((item) => item.id === question.id);
    return { quizQuestions: exists ? state.quizQuestions.map((item) => item.id === question.id ? question : item) : [...state.quizQuestions, question] };
  }),
  deleteQuizQuestion: (id) => set((state) => ({ quizQuestions: state.quizQuestions.filter((item) => item.id !== id) })),
  setGameConfig: (id, config) => set((state) => ({ gameConfigs: { ...state.gameConfigs, [id]: config } })),
  setGamification: (gamification) => set((state) => ({ gamification: { ...state.gamification, ...gamification } })),
  setSiteSettings: (siteSettings) => set((state) => ({ siteSettings: { ...state.siteSettings, ...siteSettings } })),
  setContentLevels: (contentLevels) => set({ contentLevels }),
  setBadgeDefinitions: (badgeDefinitions) => set({ badgeDefinitions }),
  addAdminLog: (entry) => set((state) => ({ adminLogs: [{ ...entry, at: new Date().toISOString() }, ...state.adminLogs].slice(0, 500) })),
  recordMistake: (id, item, correctAnswer, note = "") => set((state) => ({
    mistakes: { ...state.mistakes, [id]: { item, correctAnswer, note, count: (state.mistakes[id]?.count || 0) + 1, lastAt: Date.now() } }
  })),
  recordGameResult: ({ gameId, score, mistakes = [] }) => set((state) => {
    const stats = { ...state.gameStats, games: state.gameStats.games + 1, bestScore: Math.max(state.gameStats.bestScore, score), lightningBest: gameId === "kilat" ? Math.max(state.gameStats.lightningBest, score) : state.gameStats.lightningBest };
    const mistakeMap = { ...state.mistakes };
    mistakes.forEach((entry) => { mistakeMap[entry.id] = { item: entry.item, correctAnswer: entry.correctAnswer, note: entry.note || gameId, type: gameId, count: (mistakeMap[entry.id]?.count || 0) + 1, lastAt: Date.now() }; });
    const points = Math.max(5, score);
    return { ...activityUpdate(state), ...incrementDaily(state, "games"), ...addWeeklyXp(state, Math.round(points * (state.gameConfigs?.[gameId]?.xpMultiplier || 1))), xp: state.xp + Math.round(points * (state.gameConfigs?.[gameId]?.xpMultiplier || 1)), gameStats: stats, mistakes: mistakeMap };
  }),
  clearMistake: (id) => set((state) => { const mistakes = { ...state.mistakes }; delete mistakes[id]; return { mistakes }; }),
  claimMission: (id, points) => set((state) => {
    if (state.dailyMissions.includes(id)) return {};
    return { ...activityUpdate(state), ...addWeeklyXp(state, points), missionDate: todayKey(), dailyMissions: [...state.dailyMissions, id], xp: state.xp + points };
  })
}), {
  name: "ekisha-app-state",
  merge: (persisted = {}, current) => {
    const oldVersion = persisted.contentDataVersion || 0;
    let contentMaterials = persisted.contentMaterials || current.contentMaterials;
    let contentScenarios = persisted.contentScenarios || current.contentScenarios;
    let quizQuestions = persisted.quizQuestions || current.quizQuestions;
    if (oldVersion < 5) {
      if (Array.isArray(persisted.contentMaterials)) {
        const known = new Set(persisted.contentMaterials.map((item) => item.id));
        contentMaterials = [...persisted.contentMaterials, ...current.contentMaterials.filter((item) => !known.has(item.id))];
      }
      if (Array.isArray(persisted.contentScenarios)) {
        const known = new Set(persisted.contentScenarios.map((item) => item.id));
        contentScenarios = [...persisted.contentScenarios, ...current.contentScenarios.filter((item) => !known.has(item.id))];
      }
      if (!Array.isArray(persisted.quizQuestions) || persisted.quizQuestions.length <= 3) {
        quizQuestions = current.quizQuestions;
      } else {
        const known = new Set(persisted.quizQuestions.map((item) => item.id));
        quizQuestions = [...persisted.quizQuestions, ...current.quizQuestions.filter((item) => !known.has(item.id))];
      }
    }
    if (oldVersion < 5) contentMaterials = contentMaterials.filter((item) => item.id !== "culture-train-etiquette");
    const persistedState = { ...persisted };
    if (oldVersion < 6 && Array.isArray(persisted.contentMaterials)) { const known = new Set(persisted.contentMaterials.map((item) => item.id)); contentMaterials = [...persisted.contentMaterials, ...current.contentMaterials.filter((item) => !known.has(item.id))]; }
    ["activeStationId", "lastCompletedStationId", "stationRatings", "mapSettings", "bonusStation", "bonusDate"].forEach((key) => delete persistedState[key]);
    return { ...current, ...persistedState, contentDataVersion: 5, contentMaterials, contentScenarios, quizQuestions, siteSettings: { ...current.siteSettings, ...persisted.siteSettings }, settings: { ...current.settings, ...persisted.settings }, gameConfigs: { ...current.gameConfigs, ...persisted.gameConfigs }, gamification: { ...current.gamification, ...persisted.gamification } };
  }
}));
