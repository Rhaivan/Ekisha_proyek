const MAX_LENGTHS = {
    USERNAME: 20,
    EMAIL: 254,
    DISPLAY_NAME: 50,
    JAPANESE_TEXT: 1000,
    ANSWER: 200,
};

export const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/u;

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;

export const DISPLAY_NAME_REGEX = /^[\p{L}\s'\-]{1,50}$/u;

export const JAPANESE_TEXT_REGEX = /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}\p{P}\sー]{1,1000}$/u;

export const ANSWER_REGEX = /^[\p{L}\p{N}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}\s.,!?'"()\-]{1,200}$/u;

export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function safeRegexTest(regex, input, maxLength) {
  if (!input || typeof input !== 'string') return false;
  if (input.length > maxLength) return false;
  return regex.test(input);
}

export function isValidUsername(username) {
  return safeRegexTest(USERNAME_REGEX, username, MAX_LENGTHS.USERNAME);
}

/**
 * Validasi email dengan batas panjang
 * @param {string} email
 * @returns {boolean}
 */
export function isValidEmail(email) {
  return safeRegexTest(EMAIL_REGEX, email, MAX_LENGTHS.EMAIL);
}

/**
 * Validasi nama tampilan dengan batas panjang
 * @param {string} name
 * @returns {boolean}
 */
export function isValidDisplayName(name) {
  return safeRegexTest(DISPLAY_NAME_REGEX, name, MAX_LENGTHS.DISPLAY_NAME);
}

/**
 * Validasi teks Jepang dengan batas panjang
 * @param {string} text
 * @returns {boolean}
 */
export function isValidJapaneseText(text) {
  return safeRegexTest(JAPANESE_TEXT_REGEX, text, MAX_LENGTHS.JAPANESE_TEXT);
}

/**
 * Validasi jawaban dengan batas panjang
 * @param {string} answer
 * @returns {boolean}
 */
export function isValidAnswer(answer) {
  return safeRegexTest(ANSWER_REGEX, answer, MAX_LENGTHS.ANSWER);
}

/**
 * Validasi UUID
 * @param {string} uuid
 * @returns {boolean}
 */
export function isValidUUID(uuid) {
  return UUID_REGEX.test(uuid);
}

export default {
  USERNAME_REGEX,
  EMAIL_REGEX,
  DISPLAY_NAME_REGEX,
  JAPANESE_TEXT_REGEX,
  ANSWER_REGEX,
  UUID_REGEX,
  safeRegexTest,
  isValidUsername,
  isValidEmail,
  isValidDisplayName,
  isValidJapaneseText,
  isValidAnswer,
  isValidUUID,
};