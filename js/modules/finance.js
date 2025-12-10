/**
 * 재정 현황 모듈
 * 월별 재정 데이터 시각화
 */

import { getMonthlyFinanceData } from './budget.js';
import { createCard } from '../components/card.js';
import { setTextContent } from '../utils/security.js';

/**
 * 재정 현황 보드 렌더링
 */
export function renderFinanceBoard() {
  const container = document.getElementById('financeBoard');
  if (!container) return;

  container.innerHTML = '';

  const now = new Date();
  const year = now.getFullYear();

  const monthlyData = getMonthlyFinanceData(year);

  const card = document.createElement('div');
  card.className = 'card';

  const titleEl = document.createElement('h3');
  setTextContent(titleEl, `${year}년 월별 재정 현황`);
  card.appendChild(titleEl);

  const tableContainer = document.createElement('div');
  tableContainer.style.overflowX = 'auto';

  const table = document.createElement('table');
  table.style.cssText = 'width:100%;border-collapse:collapse;margin-top:15px;';

  // 테이블 헤더
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  headerRow.style.background = '#f8f9fa';

  const headers = ['월', '수입', '지출', '순수입'];
  headers.forEach(headerText => {
    const th = document.createElement('th');
    th.style.cssText = 'padding:10px;border:1px solid #ddd;';
    setTextContent(th, headerText);
    headerRow.appendChild(th);
  });

  thead.appendChild(headerRow);
  table.appendChild(thead);

  // 테이블 바디
  const tbody = document.createElement('tbody');

  monthlyData.forEach(monthData => {
    const row = document.createElement('tr');

    // 월
    const monthCell = document.createElement('td');
    monthCell.style.cssText = 'padding:10px;border:1px solid #ddd;';
    setTextContent(monthCell, monthData.month);
    row.appendChild(monthCell);

    // 수입
    const incomeCell = document.createElement('td');
    incomeCell.style.cssText = 'padding:10px;border:1px solid #ddd;color:#27ae60;';
    setTextContent(incomeCell, '₩' + monthData.income.toLocaleString());
    row.appendChild(incomeCell);

    // 지출
    const expenseCell = document.createElement('td');
    expenseCell.style.cssText = 'padding:10px;border:1px solid #ddd;color:#e74c3c;';
    setTextContent(expenseCell, '₩' + monthData.expense.toLocaleString());
    row.appendChild(expenseCell);

    // 순수입
    const netCell = document.createElement('td');
    const netColor = monthData.net >= 0 ? '#27ae60' : '#e74c3c';
    netCell.style.cssText = `padding:10px;border:1px solid #ddd;color:${netColor};`;
    setTextContent(netCell, '₩' + monthData.net.toLocaleString());
    row.appendChild(netCell);

    tbody.appendChild(row);
  });

  table.appendChild(tbody);
  tableContainer.appendChild(table);
  card.appendChild(tableContainer);

  container.appendChild(card);

  if (monthlyData.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.textContent = '올해 재정 데이터가 없습니다.';
    emptyMessage.style.textAlign = 'center';
    emptyMessage.style.color = '#999';
    emptyMessage.style.padding = '40px 20px';
    container.appendChild(emptyMessage);
  }
}
