/**
 * 날짜 처리 유틸리티
 * JSON 직렬화/역직렬화 시 Date 객체 손실 문제 해결
 */

/**
 * Date 객체를 ISO 문자열로 변환
 * @param {Date} date
 * @returns {string|null}
 */
export function dateToString(date) {
  if (!date) return null;
  if (typeof date === 'string') return date;
  if (date instanceof Date) return date.toISOString();
  return null;
}

/**
 * ISO 문자열을 Date 객체로 변환
 * @param {string} dateString
 * @returns {Date|null}
 */
export function stringToDate(dateString) {
  if (!dateString) return null;
  if (dateString instanceof Date) return dateString;
  const date = new Date(dateString);
  return isNaN(date.getTime()) ? null : date;
}

/**
 * 날짜를 로케일 문자열로 포맷
 * @param {Date|string} date
 * @param {string} locale
 * @returns {string}
 */
export function formatDate(date, locale = 'ko-KR') {
  const d = stringToDate(date);
  if (!d) return '날짜없음';
  return d.toLocaleDateString(locale);
}

/**
 * 날짜와 시간을 포맷
 * @param {Date|string} date
 * @param {string} locale
 * @returns {string}
 */
export function formatDateTime(date, locale = 'ko-KR') {
  const d = stringToDate(date);
  if (!d) return '날짜없음';
  return d.toLocaleString(locale);
}

/**
 * 두 날짜가 같은 날인지 확인
 * @param {Date|string} date1
 * @param {Date|string} date2
 * @returns {boolean}
 */
export function isSameDay(date1, date2) {
  const d1 = stringToDate(date1);
  const d2 = stringToDate(date2);
  if (!d1 || !d2) return false;

  return d1.getFullYear() === d2.getFullYear() &&
         d1.getMonth() === d2.getMonth() &&
         d1.getDate() === d2.getDate();
}

/**
 * 날짜가 같은 월인지 확인
 * @param {Date|string} date
 * @param {number} year
 * @param {number} month
 * @returns {boolean}
 */
export function isSameMonth(date, year, month) {
  const d = stringToDate(date);
  if (!d) return false;
  return d.getFullYear() === year && d.getMonth() === month;
}

/**
 * 오늘 날짜인지 확인
 * @param {Date|string} date
 * @returns {boolean}
 */
export function isToday(date) {
  return isSameDay(date, new Date());
}
