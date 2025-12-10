/**
 * 일정 관리 모듈
 * 가족 일정 관리 기능
 */

import { generateId } from '../utils/uuid.js';
import { formatDate, stringToDate, isSameDay, isSameMonth } from '../utils/date.js';
import { validateInput } from '../utils/security.js';
import { getCurrentUser, canEdit } from '../services/auth.js';
import { createListItem } from '../components/card.js';
import { showSuccess, showError } from '../components/notification.js';
import { confirmDialog } from '../components/modal.js';
import { setTextContent } from '../utils/security.js';

let schedules = [];
let onDataChange = null;

/**
 * 일정 모듈 초기화
 * @param {Array} scheduleList
 * @param {Function} callback
 */
export function initSchedule(scheduleList, callback) {
  schedules = scheduleList || [];
  onDataChange = callback;
}

/**
 * 캘린더 렌더링
 * @param {string} containerId
 */
export function renderCalendar(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  // 캘린더 헤더
  const header = document.createElement('h3');
  setTextContent(header, `${year}년 ${month + 1}월`);
  header.style.textAlign = 'center';
  header.style.marginBottom = '20px';
  container.appendChild(header);

  // 캘린더 그리드
  const calendar = document.createElement('div');
  calendar.className = 'calendar';

  // 요일 헤더
  const daysOfWeek = ['일', '월', '화', '수', '목', '금', '토'];
  daysOfWeek.forEach(day => {
    const dayHeader = document.createElement('div');
    dayHeader.className = 'calendar-header';
    setTextContent(dayHeader, day);
    calendar.appendChild(dayHeader);
  });

  // 첫 날 요일과 마지막 날짜
  const firstDay = new Date(year, month, 1).getDay();
  const lastDate = new Date(year, month + 1, 0).getDate();

  // 빈 셀 추가
  for (let i = 0; i < firstDay; i++) {
    const emptyCell = document.createElement('div');
    emptyCell.className = 'calendar-day';
    calendar.appendChild(emptyCell);
  }

  // 날짜 셀 추가
  const today = new Date();
  for (let date = 1; date <= lastDate; date++) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day';

    const currentDate = new Date(year, month, date);
    if (isSameDay(currentDate, today)) {
      cell.classList.add('today');
    }

    const dateLabel = document.createElement('strong');
    setTextContent(dateLabel, String(date));
    cell.appendChild(dateLabel);

    // 해당 날짜의 일정 표시
    const daySchedules = schedules.filter(s => {
      return s.date && isSameDay(s.date, currentDate);
    });

    daySchedules.forEach(schedule => {
      const scheduleEl = document.createElement('div');
      scheduleEl.style.cssText = 'font-size:10px;background:#667eea;color:white;padding:2px 4px;border-radius:4px;margin-top:2px;cursor:pointer;';
      setTextContent(scheduleEl, `${schedule.time || ''} ${schedule.title || ''}`);
      cell.appendChild(scheduleEl);
    });

    calendar.appendChild(cell);
  }

  container.appendChild(calendar);

  // 일정 목록
  renderScheduleList(containerId, year, month);
}

/**
 * 일정 목록 렌더링
 * @param {string} containerId
 * @param {number} year
 * @param {number} month
 */
function renderScheduleList(containerId, year, month) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const listContainer = document.createElement('div');
  listContainer.style.marginTop = '30px';

  const listHeader = document.createElement('h3');
  setTextContent(listHeader, '이번 달 일정');
  listContainer.appendChild(listHeader);

  const monthSchedules = schedules
    .filter(s => s.date && isSameMonth(s.date, year, month))
    .sort((a, b) => new Date(a.date) - new Date(b.date));

  monthSchedules.forEach(schedule => {
    const canEditSchedule = canEdit(schedule.authorId);

    const actions = [];
    if (canEditSchedule) {
      actions.push({
        text: '삭제',
        className: 'btn-danger',
        onClick: () => removeSchedule(schedule.id)
      });
    }

    const item = createListItem({
      title: schedule.title || '제목없음',
      subtitle: schedule.description || '',
      meta: `${formatDate(schedule.date)} ${schedule.time || ''} | ${schedule.author || '익명'}`,
      actions
    });

    listContainer.appendChild(item);
  });

  if (monthSchedules.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.textContent = '이번 달 일정이 없습니다.';
    emptyMessage.style.textAlign = 'center';
    emptyMessage.style.color = '#999';
    emptyMessage.style.padding = '20px';
    listContainer.appendChild(emptyMessage);
  }

  container.appendChild(listContainer);
}

/**
 * 새 일정 추가
 * @param {Object} scheduleData
 * @returns {Object|null}
 */
export function addSchedule(scheduleData) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    showError('로그인이 필요합니다.');
    return null;
  }

  // 입력 검증
  if (!validateInput(scheduleData.title, { required: true, minLength: 1 })) {
    showError('제목을 입력해주세요.');
    return null;
  }

  if (!scheduleData.date) {
    showError('날짜를 입력해주세요.');
    return null;
  }

  if (!validateInput(scheduleData.time, { required: true })) {
    showError('시간을 입력해주세요.');
    return null;
  }

  const date = stringToDate(scheduleData.date);
  if (!date) {
    showError('올바른 날짜를 입력해주세요.');
    return null;
  }

  const newSchedule = {
    id: generateId(),
    title: scheduleData.title.trim(),
    date: date,
    time: scheduleData.time,
    description: scheduleData.description?.trim() || '',
    author: currentUser.name,
    authorId: currentUser.id
  };

  schedules.push(newSchedule);

  if (onDataChange) {
    onDataChange('schedule', newSchedule);
  }

  showSuccess('일정이 추가되었습니다.');
  return newSchedule;
}

/**
 * 일정 삭제
 * @param {string} id
 */
export async function removeSchedule(id) {
  const confirmed = await confirmDialog('정말로 이 일정을 삭제하시겠습니까?');
  if (!confirmed) return;

  const index = schedules.findIndex(s => s.id === id);
  if (index !== -1) {
    schedules.splice(index, 1);

    if (onDataChange) {
      onDataChange('scheduleRemoved', id);
    }

    showSuccess('일정이 삭제되었습니다.');
  }
}

/**
 * 일정 가져오기
 * @returns {Array}
 */
export function getSchedules() {
  return schedules;
}

/**
 * 일정 개수
 * @returns {number}
 */
export function getScheduleCount() {
  return schedules.length;
}

/**
 * 일정 설정
 * @param {Array} scheduleList
 */
export function setSchedules(scheduleList) {
  schedules = scheduleList || [];
}
