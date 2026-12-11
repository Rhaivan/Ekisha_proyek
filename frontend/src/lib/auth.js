const USERS_KEY = "ekisha-local-users";
const DEMO_ADMIN_EMAIL = "admin@ekisha.local";
const DEMO_ADMIN_PASSWORD = "EkishaDemo2026!";
function bytesToBase64(bytes) { return btoa(String.fromCharCode(...new Uint8Array(bytes))); }
function base64ToBytes(value) { return Uint8Array.from(atob(value), (character) => character.charCodeAt(0)); }
function ensureCrypto() { if (!globalThis.crypto?.subtle || !globalThis.crypto?.getRandomValues || !globalThis.crypto?.randomUUID) throw new Error("Browser perlu HTTPS atau localhost agar fitur keamanan akun tersedia."); }
async function deriveHash(password, salt) {
  ensureCrypto();
  if (!globalThis.crypto?.subtle) throw new Error("Browser perlu HTTPS atau localhost agar fitur hash sandi tersedia.");
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", salt, iterations: 210000, hash: "SHA-256" }, key, 256);
  return bytesToBase64(bits);
}
function readUsers() { try { return JSON.parse(localStorage.getItem(USERS_KEY) || "[]"); } catch { return []; } }
async function seedDemoAdmin() {
  ensureCrypto();
  const users = readUsers();
  if (users.some((user) => user.email === DEMO_ADMIN_EMAIL)) return;
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const record = { id: crypto.randomUUID(), name: "Admin Ekisha (Demo)", email: DEMO_ADMIN_EMAIL, role: "admin", salt: bytesToBase64(salt), passwordHash: await deriveHash(DEMO_ADMIN_PASSWORD, salt), createdAt: new Date().toISOString(), active: true, onboardingComplete: true };
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, record]));
}
export async function registerAccount({ name, email, password }) {
  ensureCrypto();
  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsers();
  if (normalizedEmail === DEMO_ADMIN_EMAIL) throw new Error("Email ini disediakan khusus untuk akun admin demo.");
  if (!name.trim()) throw new Error("Nama panggilan wajib diisi.");
  if (users.some((user) => user.email === normalizedEmail)) throw new Error("Email ini sudah terdaftar.");
  if (password.length < 8) throw new Error("Kata sandi minimal 8 karakter.");
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const record = { id: crypto.randomUUID(), name: name.trim(), email: normalizedEmail, role: "user", salt: bytesToBase64(salt), passwordHash: await deriveHash(password, salt), createdAt: new Date().toISOString(), active: true, onboardingComplete: false };
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, record]));
  return { id: record.id, name: record.name, email: record.email, role: record.role, onboardingComplete: false };
}
export async function authenticate({ email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  let user = readUsers().find((item) => item.email === normalizedEmail);
  if (!user && normalizedEmail === DEMO_ADMIN_EMAIL) {
    await seedDemoAdmin();
    user = readUsers().find((item) => item.email === normalizedEmail);
  }
  if (!user) throw new Error("Email atau kata sandi tidak cocok.");
  if (user.blocked || user.active === false) throw new Error("Akun ini sedang dinonaktifkan. Hubungi admin stasiun.");
  const candidate = await deriveHash(password, base64ToBytes(user.salt));
  if (candidate !== user.passwordHash) throw new Error("Email atau kata sandi tidak cocok.");
  return { id: user.id, name: user.name, email: user.email, role: user.role, onboardingComplete: user.onboardingComplete || false, level: user.level || null };
}
