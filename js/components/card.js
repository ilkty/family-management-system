/**
 * 카드 컴포넌트
 * 재사용 가능한 카드 UI 생성
 */

import { setTextContent } from '../utils/security.js';

/**
 * 카드 엘리먼트 생성
 * @param {Object} options
 * @returns {HTMLElement}
 */
export function createCard(options = {}) {
  const {
    className = '',
    title = '',
    content = '',
    footer = null,
    onClick = null
  } = options;

  const card = document.createElement('div');
  card.className = `card ${className}`.trim();

  if (title) {
    const titleEl = document.createElement('h3');
    titleEl.style.marginBottom = '10px';
    setTextContent(titleEl, title);
    card.appendChild(titleEl);
  }

  if (content) {
    const contentEl = document.createElement('div');
    contentEl.className = 'card-content';

    if (typeof content === 'string') {
      setTextContent(contentEl, content);
    } else if (content instanceof HTMLElement) {
      contentEl.appendChild(content);
    }

    card.appendChild(contentEl);
  }

  if (footer) {
    const footerEl = document.createElement('div');
    footerEl.className = 'card-footer';
    footerEl.style.cssText = 'margin-top: 15px; padding-top: 15px; border-top: 1px solid #e1e5e9;';

    if (typeof footer === 'string') {
      setTextContent(footerEl, footer);
    } else if (footer instanceof HTMLElement) {
      footerEl.appendChild(footer);
    }

    card.appendChild(footerEl);
  }

  if (onClick) {
    card.style.cursor = 'pointer';
    card.addEventListener('click', onClick);
  }

  return card;
}

/**
 * 통계 카드 생성
 * @param {Object} options
 * @returns {HTMLElement}
 */
export function createStatCard(options = {}) {
  const {
    value = '0',
    label = '',
    className = ''
  } = options;

  const card = document.createElement('div');
  card.className = `stat-card ${className}`.trim();

  const valueEl = document.createElement('div');
  valueEl.className = 'stat-number';
  setTextContent(valueEl, value);

  const labelEl = document.createElement('div');
  setTextContent(labelEl, label);

  card.appendChild(valueEl);
  card.appendChild(labelEl);

  return card;
}

/**
 * 리스트 아이템 카드 생성
 * @param {Object} options
 * @returns {HTMLElement}
 */
export function createListItem(options = {}) {
  const {
    title = '',
    subtitle = '',
    meta = '',
    actions = [],
    className = ''
  } = options;

  const item = document.createElement('div');
  item.className = `card ${className}`.trim();
  item.style.display = 'flex';
  item.style.justifyContent = 'space-between';
  item.style.alignItems = 'flex-start';
  item.style.gap = '10px';

  // 왼쪽 컨텐츠
  const content = document.createElement('div');
  content.style.flex = '1';

  if (title) {
    const titleEl = document.createElement('h3');
    titleEl.style.marginBottom = '10px';
    setTextContent(titleEl, title);
    content.appendChild(titleEl);
  }

  if (subtitle) {
    const subtitleEl = document.createElement('p');
    subtitleEl.style.marginBottom = '10px';
    setTextContent(subtitleEl, subtitle);
    content.appendChild(subtitleEl);
  }

  if (meta) {
    const metaEl = document.createElement('small');
    metaEl.style.color = '#666';
    setTextContent(metaEl, meta);
    content.appendChild(metaEl);
  }

  item.appendChild(content);

  // 오른쪽 액션 버튼들
  if (actions.length > 0) {
    const actionContainer = document.createElement('div');
    actionContainer.style.cssText = 'display: flex; gap: 8px; flex-wrap: wrap;';

    actions.forEach(action => {
      const btn = document.createElement('button');
      btn.className = `btn ${action.className || ''}`.trim();
      setTextContent(btn, action.text);

      if (action.onClick) {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          action.onClick();
        });
      }

      if (action.dataAttr) {
        Object.entries(action.dataAttr).forEach(([key, value]) => {
          btn.setAttribute(key, value);
        });
      }

      actionContainer.appendChild(btn);
    });

    item.appendChild(actionContainer);
  }

  return item;
}
