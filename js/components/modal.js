/**
 * 모달 컴포넌트
 * 재사용 가능한 모달 관리
 */

import { setTextContent } from '../utils/security.js';

/**
 * 모달 열기
 * @param {string} modalId
 */
export function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = 'block';
  }
}

/**
 * 모달 닫기
 * @param {string} modalId
 */
export function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;

  modal.style.display = 'none';

  // 모달 폼 초기화
  const form = modal.querySelector('form');
  if (form) {
    form.reset();
  }

  // 개별 입력 필드 초기화
  modal.querySelectorAll('input, textarea, select').forEach(input => {
    if (input.type === 'checkbox' || input.type === 'radio') {
      input.checked = false;
    } else {
      input.value = '';
    }
  });
}

/**
 * 모든 모달 닫기
 */
export function closeAllModals() {
  document.querySelectorAll('.modal').forEach(modal => {
    modal.style.display = 'none';
  });
}

/**
 * 모달 초기화
 */
export function initModals() {
  // 닫기 버튼 이벤트
  document.querySelectorAll('.close').forEach(closeBtn => {
    closeBtn.addEventListener('click', () => {
      const modalId = closeBtn.getAttribute('data-close');
      if (modalId) {
        closeModal(modalId);
      }
    });
  });

  // 모달 외부 클릭 시 닫기
  window.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
      e.target.style.display = 'none';
    }
  });

  // ESC 키로 모달 닫기
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
    }
  });
}

/**
 * 동적 모달 생성
 * @param {Object} options
 * @returns {HTMLElement}
 */
export function createModal(options) {
  const {
    id,
    title,
    content,
    buttons = []
  } = options;

  const modal = document.createElement('div');
  modal.id = id;
  modal.className = 'modal';

  const modalContent = document.createElement('div');
  modalContent.className = 'modal-content';

  const closeBtn = document.createElement('span');
  closeBtn.className = 'close';
  closeBtn.setAttribute('data-close', id);
  closeBtn.innerHTML = '&times;';

  const titleEl = document.createElement('h3');
  setTextContent(titleEl, title);

  const contentEl = document.createElement('div');
  contentEl.className = 'modal-body';
  if (typeof content === 'string') {
    setTextContent(contentEl, content);
  } else if (content instanceof HTMLElement) {
    contentEl.appendChild(content);
  }

  const buttonContainer = document.createElement('div');
  buttonContainer.className = 'modal-buttons';
  buttonContainer.style.cssText = 'margin-top: 20px; display: flex; gap: 10px; justify-content: flex-end;';

  buttons.forEach(btnConfig => {
    const btn = document.createElement('button');
    btn.className = `btn ${btnConfig.className || ''}`;
    setTextContent(btn, btnConfig.text);
    if (btnConfig.onClick) {
      btn.addEventListener('click', btnConfig.onClick);
    }
    buttonContainer.appendChild(btn);
  });

  modalContent.appendChild(closeBtn);
  modalContent.appendChild(titleEl);
  modalContent.appendChild(contentEl);
  if (buttons.length > 0) {
    modalContent.appendChild(buttonContainer);
  }

  modal.appendChild(modalContent);

  return modal;
}

/**
 * 확인 다이얼로그
 * @param {string} message
 * @returns {Promise<boolean>}
 */
export function confirmDialog(message) {
  return new Promise((resolve) => {
    const modal = createModal({
      id: 'confirmDialog',
      title: '확인',
      content: message,
      buttons: [
        {
          text: '취소',
          className: 'btn-secondary',
          onClick: () => {
            closeModal('confirmDialog');
            modal.remove();
            resolve(false);
          }
        },
        {
          text: '확인',
          className: 'btn-danger',
          onClick: () => {
            closeModal('confirmDialog');
            modal.remove();
            resolve(true);
          }
        }
      ]
    });

    document.body.appendChild(modal);
    openModal('confirmDialog');
  });
}
