/**
 * 알림 컴포넌트
 * 토스트 알림 관리
 */

import { setTextContent } from '../utils/security.js';

/**
 * 알림 표시
 * @param {string} message
 * @param {string} type - success, error, info
 * @param {number} duration
 */
export function showNotification(message, type = 'info', duration = 3000) {
  const notification = document.createElement('div');
  notification.className = `notification ${type}`;

  const messageEl = document.createElement('span');
  setTextContent(messageEl, message);

  notification.appendChild(messageEl);
  document.body.appendChild(notification);

  // 자동으로 제거
  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, duration);
}

/**
 * 성공 알림
 * @param {string} message
 */
export function showSuccess(message) {
  showNotification(message, 'success');
}

/**
 * 에러 알림
 * @param {string} message
 */
export function showError(message) {
  showNotification(message, 'error');
}

/**
 * 정보 알림
 * @param {string} message
 */
export function showInfo(message) {
  showNotification(message, 'info');
}
