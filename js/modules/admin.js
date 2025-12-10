/**
 * 관리자 모듈
 * 시스템 관리 및 사용자 관리
 */

import { getAllUsers, removeUser, isAdmin } from '../services/auth.js';
import { exportData, clearAllData } from '../services/storage.js';
import { showSuccess, showError } from '../components/notification.js';
import { confirmDialog } from '../components/modal.js';
import { setTextContent } from '../utils/security.js';

/**
 * 관리자 패널 렌더링
 * @param {Object} data
 */
export function renderAdminPanel(data) {
  if (!isAdmin()) {
    showError('관리자 권한이 필요합니다.');
    return;
  }

  renderUserList();
  renderSystemStats(data);
}

/**
 * 사용자 목록 렌더링
 */
function renderUserList() {
  const container = document.getElementById('userList');
  if (!container) return;

  container.innerHTML = '';

  const users = getAllUsers();
  if (!users) return;

  users.forEach(user => {
    const userItem = document.createElement('div');
    userItem.style.cssText = 'display:flex;justify-content:space-between;align-items:center;padding:10px;background:#f8f9fa;border-radius:8px;margin-bottom:10px;';

    const userInfo = document.createElement('div');

    const nameEl = document.createElement('strong');
    setTextContent(nameEl, user.name);
    userInfo.appendChild(nameEl);

    const idEl = document.createElement('span');
    setTextContent(idEl, ` (${user.id})`);
    userInfo.appendChild(idEl);

    userInfo.appendChild(document.createElement('br'));

    const roleEl = document.createElement('small');
    setTextContent(roleEl, `권한: ${user.role === 'admin' ? '관리자' : '사용자'}`);
    userInfo.appendChild(roleEl);

    userItem.appendChild(userInfo);

    // 관리자는 삭제 불가
    if (user.id !== 'admin') {
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-danger';
      setTextContent(deleteBtn, '삭제');
      deleteBtn.addEventListener('click', () => handleUserRemove(user.id, user.name));
      userItem.appendChild(deleteBtn);
    }

    container.appendChild(userItem);
  });
}

/**
 * 사용자 삭제 처리
 * @param {string} userId
 * @param {string} userName
 */
async function handleUserRemove(userId, userName) {
  const confirmed = await confirmDialog(`정말로 ${userName} 사용자를 삭제하시겠습니까?`);
  if (!confirmed) return;

  const success = removeUser(userId);
  if (success) {
    showSuccess('사용자가 삭제되었습니다.');
    renderUserList();
  } else {
    showError('사용자 삭제에 실패했습니다.');
  }
}

/**
 * 시스템 통계 렌더링
 * @param {Object} data
 */
function renderSystemStats(data) {
  const container = document.getElementById('systemStats');
  if (!container) return;

  const users = getAllUsers();
  const userCount = users ? users.length : 0;

  container.innerHTML = '';

  const stats = [
    { label: '총 사용자', value: `${userCount}명` },
    { label: '총 블로그 포스트', value: `${(data.blogPosts || []).length}개` },
    { label: '총 가계부 항목', value: `${(data.budgetItems || []).length}개` },
    { label: '총 일정', value: `${(data.schedules || []).length}개` }
  ];

  stats.forEach(stat => {
    const statItem = document.createElement('div');
    statItem.style.marginBottom = '15px';

    const labelEl = document.createElement('strong');
    setTextContent(labelEl, stat.label + ': ');

    const valueEl = document.createElement('span');
    setTextContent(valueEl, stat.value);

    statItem.appendChild(labelEl);
    statItem.appendChild(valueEl);
    container.appendChild(statItem);
  });

  // 액션 버튼들
  const buttonContainer = document.createElement('div');
  buttonContainer.style.cssText = 'margin-top: 20px; display:flex; gap:10px; flex-wrap: wrap;';

  const exportBtn = document.createElement('button');
  exportBtn.className = 'btn';
  exportBtn.id = 'btnExport';
  setTextContent(exportBtn, '데이터 내보내기');
  exportBtn.addEventListener('click', () => handleExportData(data));
  buttonContainer.appendChild(exportBtn);

  const clearBtn = document.createElement('button');
  clearBtn.className = 'btn btn-danger';
  clearBtn.id = 'btnClearAll';
  setTextContent(clearBtn, '모든 데이터 삭제');
  clearBtn.addEventListener('click', handleClearAllData);
  buttonContainer.appendChild(clearBtn);

  container.appendChild(buttonContainer);
}

/**
 * 데이터 내보내기 처리
 * @param {Object} data
 */
function handleExportData(data) {
  try {
    const blob = exportData(data);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'family_data_' + new Date().toISOString().split('T')[0] + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showSuccess('데이터가 내보내기되었습니다.');
  } catch (error) {
    console.error('데이터 내보내기 오류:', error);
    showError('데이터 내보내기에 실패했습니다.');
  }
}

/**
 * 모든 데이터 삭제 처리
 */
async function handleClearAllData() {
  const confirmed1 = await confirmDialog('정말로 모든 데이터를 삭제하시겠습니까?');
  if (!confirmed1) return;

  const confirmed2 = await confirmDialog('다시 한 번 확인합니다. 모든 데이터가 삭제됩니다.');
  if (!confirmed2) return;

  const success = clearAllData();
  if (success) {
    showSuccess('모든 데이터가 삭제되었습니다.');
    // 페이지 새로고침
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  } else {
    showError('데이터 삭제에 실패했습니다.');
  }
}
