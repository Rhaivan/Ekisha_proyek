// Daftar password umum yang dilarang (subset, dalam produksi gunakan daftar lengkap)
const COMMON_PASSWORDS = new Set([
  'password123',
  '1234567890',
  'qwerty1234',
  'admin12345',
  'password1234',
  '1234567890',
  'iloveyou123',
  'sunshine123',
  'princess123',
  'football123',
  'charlie123',
  'shadow1234',
  'master1234',
  'dragon1234',
  'monkey1234',
]);

/**
 * Validasi password sesuai kebijakan
 * @param {string} password
 * @returns {boolean}
 */
export function validate(password) {
  if (!password || typeof password !== 'string') return false;
  
  // Cek panjang minimum
  if (password.length < 10) return false;
  
  // Cek panjang maksimum
  if (password.length > 128) return false;
  
  // Cek huruf besar
  if (!/[A-Z]/.test(password)) return false;
  
  // Cek huruf kecil
  if (!/[a-z]/.test(password)) return false;
  
  // Cek angka
  if (!/[0-9]/.test(password)) return false;
  
  // Cek password umum
  if (COMMON_PASSWORDS.has(password.toLowerCase())) return false;
  
  return true;
}

/**
 * Pesan error yang deskriptif
 * @returns {string}
 */
export function getErrorMessage() {
  return 'Password harus minimal 10 karakter, mengandung huruf besar, huruf kecil, dan angka, serta tidak boleh merupakan password umum';
}

/**
 * Hitung kekuatan password (0-4)
 * @param {string} password
 * @returns {number}
 */
export function getStrength(password) {
  let strength = 0;
  
  if (password.length >= 10) strength++;
  if (password.length >= 14) strength++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[^A-Za-z0-9]/.test(password)) strength++;
  
  return Math.min(strength, 4);
}

export default {
  validate,
  getErrorMessage,
  getStrength,
};