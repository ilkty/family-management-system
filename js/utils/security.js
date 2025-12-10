/**
 * 보안 유틸리티
 * XSS 방지 및 비밀번호 해싱
 */

/**
 * HTML 이스케이프 (XSS 방지)
 * @param {string} str
 * @returns {string}
 */
export function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * 안전하게 텍스트 노드 생성
 * @param {string} text
 * @returns {Text}
 */
export function createTextNode(text) {
  return document.createTextNode(text || '');
}

/**
 * 안전하게 엘리먼트에 텍스트 설정
 * @param {HTMLElement} element
 * @param {string} text
 */
export function setTextContent(element, text) {
  element.textContent = text || '';
}

/**
 * 간단한 해시 함수 (비밀번호용)
 * 주의: 실제 프로덕션에서는 bcrypt 등을 사용해야 함
 * @param {string} str
 * @returns {Promise<string>}
 */
export async function hashPassword(str) {
  if (!str) return '';

  // Web Crypto API 사용
  const encoder = new TextEncoder();
  const data = encoder.encode(str);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

/**
 * 비밀번호 검증
 * @param {string} password
 * @param {string} hash
 * @returns {Promise<boolean>}
 */
export async function verifyPassword(password, hash) {
  const inputHash = await hashPassword(password);
  return inputHash === hash;
}

/**
 * 입력 값 검증
 * @param {string} value
 * @param {Object} options
 * @returns {boolean}
 */
export function validateInput(value, options = {}) {
  const {
    required = false,
    minLength = 0,
    maxLength = Infinity,
    pattern = null
  } = options;

  if (required && (!value || value.trim().length === 0)) {
    return false;
  }

  if (value && value.length < minLength) {
    return false;
  }

  if (value && value.length > maxLength) {
    return false;
  }

  if (pattern && !pattern.test(value)) {
    return false;
  }

  return true;
}

/**
 * 숫자 검증
 * @param {any} value
 * @param {Object} options
 * @returns {boolean}
 */
export function validateNumber(value, options = {}) {
  const {
    min = -Infinity,
    max = Infinity,
    integer = false
  } = options;

  const num = Number(value);

  if (isNaN(num)) return false;
  if (num < min || num > max) return false;
  if (integer && !Number.isInteger(num)) return false;

  return true;
}
