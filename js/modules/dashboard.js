/**
 * 대시보드 모듈
 * 전체 데이터 요약 및 최근 활동 표시
 */

import { formatDate } from '../utils/date.js';
import { createCard } from '../components/card.js';
import { setTextContent } from '../utils/security.js';
import { getMonthlyExpense } from './budget.js';
import { getBlogCount } from './blog.js';
import { getScheduleCount } from './schedule.js';

/**
 * 대시보드 렌더링
 * @param {Object} data
 */
export function renderDashboard(data) {
  updateStats();
  renderRecentActivity(data);
}

/**
 * 통계 업데이트
 */
export function updateStats() {
  const monthlyExpense = getMonthlyExpense();
  const blogCount = getBlogCount();
  const scheduleCount = getScheduleCount();

  const totalBudgetEl = document.getElementById('totalBudget');
  if (totalBudgetEl) {
    setTextContent(totalBudgetEl, '₩' + monthlyExpense.toLocaleString());
  }

  const blogCountEl = document.getElementById('blogCount');
  if (blogCountEl) {
    setTextContent(blogCountEl, String(blogCount));
  }

  const scheduleCountEl = document.getElementById('scheduleCount');
  if (scheduleCountEl) {
    setTextContent(scheduleCountEl, String(scheduleCount));
  }
}

/**
 * 최근 활동 렌더링
 * @param {Object} data
 */
export function renderRecentActivity(data) {
  const container = document.getElementById('recentActivity');
  if (!container) return;

  container.innerHTML = '';

  const activities = [];

  // 블로그 포스트
  (data.blogPosts || []).slice(-3).forEach(post => {
    activities.push({
      type: 'blog',
      data: post,
      date: post.date
    });
  });

  // 가계부 항목
  (data.budgetItems || []).slice(-3).forEach(item => {
    activities.push({
      type: 'budget',
      data: item,
      date: item.date
    });
  });

  // 일정
  (data.schedules || []).slice(-3).forEach(schedule => {
    activities.push({
      type: 'schedule',
      data: schedule,
      date: schedule.date
    });
  });

  // 날짜순 정렬
  const sortedActivities = activities
    .filter(a => a.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  sortedActivities.forEach(activity => {
    const contentDiv = document.createElement('div');

    const textEl = document.createElement('p');
    const strongEl = document.createElement('strong');

    let content = '';
    if (activity.type === 'blog') {
      content = `${activity.data.author || '익명'}님이 "${activity.data.title || '제목없음'}" 블로그 포스트를 작성했습니다.`;
    } else if (activity.type === 'budget') {
      const type = activity.data.type === 'income' ? '수입' : '지출';
      const amount = (activity.data.amount || 0).toLocaleString();
      content = `${activity.data.author || '익명'}님이 ${type} "${activity.data.description || '설명없음'}"을(를) ₩${amount}으로 기록했습니다.`;
    } else if (activity.type === 'schedule') {
      content = `${activity.data.author || '익명'}님이 "${activity.data.title || '제목없음'}" 일정을 추가했습니다.`;
    }

    setTextContent(strongEl, content);
    textEl.appendChild(strongEl);
    contentDiv.appendChild(textEl);

    const dateEl = document.createElement('small');
    dateEl.style.color = '#666';
    setTextContent(dateEl, formatDate(activity.date));
    contentDiv.appendChild(dateEl);

    const card = createCard({
      content: contentDiv
    });

    container.appendChild(card);
  });

  if (sortedActivities.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.textContent = '최근 활동이 없습니다.';
    emptyMessage.style.textAlign = 'center';
    emptyMessage.style.color = '#999';
    emptyMessage.style.padding = '40px 20px';
    container.appendChild(emptyMessage);
  }
}
