/**
 * 가계부 모듈
 * 수입/지출 관리 기능
 */

import { generateId } from '../utils/uuid.js';
import { formatDate, stringToDate, isSameMonth } from '../utils/date.js';
import { validateInput, validateNumber } from '../utils/security.js';
import { getCurrentUser, canEdit } from '../services/auth.js';
import { createListItem, createStatCard } from '../components/card.js';
import { showSuccess, showError } from '../components/notification.js';
import { confirmDialog } from '../components/modal.js';
import { setTextContent } from '../utils/security.js';

let budgetItems = [];
let onDataChange = null;

/**
 * 가계부 모듈 초기화
 * @param {Array} items
 * @param {Function} callback
 */
export function initBudget(items, callback) {
  budgetItems = items || [];
  onDataChange = callback;
}

/**
 * 가계부 항목 렌더링
 * @param {string} containerId
 */
export function renderBudgetItems(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';

  const sortedItems = [...budgetItems].sort((a, b) => {
    const dateA = new Date(b.date || 0);
    const dateB = new Date(a.date || 0);
    return dateA - dateB;
  });

  sortedItems.forEach(item => {
    const canEditItem = canEdit(item.authorId);

    // 컨텐츠 생성
    const contentDiv = document.createElement('div');

    const titleEl = document.createElement('strong');
    setTextContent(titleEl, item.description || '설명없음');
    contentDiv.appendChild(titleEl);
    contentDiv.appendChild(document.createElement('br'));

    const metaEl = document.createElement('small');
    setTextContent(metaEl, `카테고리: ${item.category || '기타'} | ${item.author || '익명'} | ${formatDate(item.date)}`);
    contentDiv.appendChild(metaEl);

    // 금액과 액션 버튼
    const rightDiv = document.createElement('div');
    rightDiv.style.textAlign = 'right';

    const amountEl = document.createElement('div');
    amountEl.className = item.type === 'income' ? 'income' : 'amount';
    const sign = item.type === 'income' ? '+' : '-';
    setTextContent(amountEl, `${sign}₩${(item.amount || 0).toLocaleString()}`);
    rightDiv.appendChild(amountEl);

    if (canEditItem) {
      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'btn btn-danger';
      setTextContent(deleteBtn, '삭제');
      deleteBtn.addEventListener('click', () => removeItem(item.id));
      rightDiv.appendChild(deleteBtn);
    }

    // 전체 아이템
    const itemEl = document.createElement('div');
    itemEl.className = 'expense-item';
    itemEl.appendChild(contentDiv);
    itemEl.appendChild(rightDiv);

    container.appendChild(itemEl);
  });

  if (sortedItems.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.textContent = '아직 기록된 수입/지출이 없습니다.';
    emptyMessage.style.textAlign = 'center';
    emptyMessage.style.color = '#999';
    emptyMessage.style.padding = '40px 20px';
    container.appendChild(emptyMessage);
  }

  // 통계 업데이트
  updateBudgetStats();
}

/**
 * 통계 업데이트
 */
export function updateBudgetStats() {
  const { totalIncome, totalExpense, netAmount } = calculateTotals();

  const incomeEl = document.getElementById('totalIncome');
  if (incomeEl) setTextContent(incomeEl, '₩' + totalIncome.toLocaleString());

  const expenseEl = document.getElementById('totalExpense');
  if (expenseEl) setTextContent(expenseEl, '₩' + totalExpense.toLocaleString());

  const netEl = document.getElementById('netAmount');
  if (netEl) setTextContent(netEl, '₩' + netAmount.toLocaleString());
}

/**
 * 총 합계 계산
 * @returns {Object}
 */
export function calculateTotals() {
  let totalIncome = 0;
  let totalExpense = 0;

  budgetItems.forEach(item => {
    if (item.type === 'income') {
      totalIncome += Number(item.amount) || 0;
    } else {
      totalExpense += Number(item.amount) || 0;
    }
  });

  return {
    totalIncome,
    totalExpense,
    netAmount: totalIncome - totalExpense
  };
}

/**
 * 이번 달 지출 계산
 * @returns {number}
 */
export function getMonthlyExpense() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  return budgetItems
    .filter(item => {
      return item.type === 'expense' &&
             item.date &&
             isSameMonth(item.date, currentYear, currentMonth);
    })
    .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
}

/**
 * 새 항목 추가
 * @param {Object} itemData
 * @returns {Object|null}
 */
export function addBudgetItem(itemData) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    showError('로그인이 필요합니다.');
    return null;
  }

  // 입력 검증
  if (!validateInput(itemData.description, { required: true, minLength: 1 })) {
    showError('내용을 입력해주세요.');
    return null;
  }

  if (!validateNumber(itemData.amount, { min: 0 })) {
    showError('올바른 금액을 입력해주세요.');
    return null;
  }

  const newItem = {
    id: generateId(),
    type: itemData.type || 'expense',
    description: itemData.description.trim(),
    amount: parseInt(itemData.amount, 10),
    category: itemData.category || '기타',
    author: currentUser.name,
    authorId: currentUser.id,
    date: new Date()
  };

  budgetItems.push(newItem);

  if (onDataChange) {
    onDataChange('budget', newItem);
  }

  showSuccess('가계부 항목이 추가되었습니다.');
  return newItem;
}

/**
 * 항목 삭제
 * @param {string} id
 */
export async function removeItem(id) {
  const confirmed = await confirmDialog('정말로 이 항목을 삭제하시겠습니까?');
  if (!confirmed) return;

  const index = budgetItems.findIndex(item => item.id === id);
  if (index !== -1) {
    budgetItems.splice(index, 1);

    if (onDataChange) {
      onDataChange('budgetRemoved', id);
    }

    showSuccess('가계부 항목이 삭제되었습니다.');
  }
}

/**
 * 가계부 항목 가져오기
 * @returns {Array}
 */
export function getBudgetItems() {
  return budgetItems;
}

/**
 * 가계부 항목 설정
 * @param {Array} items
 */
export function setBudgetItems(items) {
  budgetItems = items || [];
}

/**
 * 월별 재정 데이터 가져오기
 * @param {number} year
 * @returns {Array}
 */
export function getMonthlyFinanceData(year) {
  const monthlyData = [];

  for (let month = 0; month < 12; month++) {
    const income = budgetItems
      .filter(item => {
        return item.type === 'income' &&
               item.date &&
               isSameMonth(item.date, year, month);
      })
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const expense = budgetItems
      .filter(item => {
        return item.type === 'expense' &&
               item.date &&
               isSameMonth(item.date, year, month);
      })
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    if (income > 0 || expense > 0) {
      monthlyData.push({
        month: `${month + 1}월`,
        income,
        expense,
        net: income - expense
      });
    }
  }

  return monthlyData;
}
