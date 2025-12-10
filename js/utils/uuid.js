/**
 * UUID 생성 유틸리티
 * Date.now() 기반 ID 충돌 문제를 해결
 */

let idCounter = 0;

/**
 * 고유한 ID 생성
 * @returns {string} 고유 ID
 */
export function generateId() {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000);
  idCounter = (idCounter + 1) % 10000;
  return `${timestamp}-${random}-${idCounter}`;
}

/**
 * UUID v4 생성 (RFC 4122 호환)
 * @returns {string} UUID
 */
export function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}
