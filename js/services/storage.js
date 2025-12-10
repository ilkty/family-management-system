/**
 * 로컬 스토리지 관리 서비스
 * 데이터 저장/로드 로직 중앙화
 */

import { dateToString, stringToDate } from '../utils/date.js';

const STORAGE_KEY = 'familyData';

/**
 * 데이터 저장
 * @param {Object} data
 */
export function saveData(data) {
  try {
    const serialized = {
      blogPosts: data.blogPosts || [],
      budgetItems: data.budgetItems || [],
      schedules: data.schedules || [],
      lastSaved: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
    console.log('✅ 데이터 저장 완료');
    return true;
  } catch (error) {
    console.error('❌ 저장 오류:', error);
    return false;
  }
}

/**
 * 데이터 로드
 * @returns {Object|null}
 */
export function loadData() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return null;

    const parsed = JSON.parse(data);

    // Date 객체 복원
    return {
      blogPosts: (parsed.blogPosts || []).map(post => ({
        ...post,
        date: stringToDate(post.date)
      })),
      budgetItems: (parsed.budgetItems || []).map(item => ({
        ...item,
        date: stringToDate(item.date)
      })),
      schedules: (parsed.schedules || []).map(schedule => ({
        ...schedule,
        date: stringToDate(schedule.date)
      })),
      lastSaved: parsed.lastSaved
    };
  } catch (error) {
    console.error('❌ 로드 오류:', error);
    return null;
  }
}

/**
 * 초기 데모 데이터 생성
 * @returns {Object}
 */
export function createInitialData() {
  return {
    blogPosts: [
      {
        id: '1',
        title: '가족 여행 계획',
        content: '이번 여름휴가 계획을 세워보았습니다.',
        author: '엄마',
        authorId: 'mom',
        date: new Date('2025-08-01')
      }
    ],
    budgetItems: [
      {
        id: '2',
        type: 'expense',
        description: '마트 장보기',
        amount: 150000,
        category: '식비',
        author: '엄마',
        authorId: 'mom',
        date: new Date('2025-08-20')
      },
      {
        id: '3',
        type: 'income',
        description: '월급',
        amount: 3000000,
        category: '급여',
        author: '아빠',
        authorId: 'dad',
        date: new Date('2025-08-01')
      }
    ],
    schedules: [
      {
        id: '4',
        title: '가족 외식',
        date: new Date('2025-08-25'),
        time: '18:00',
        description: '저녁 외식',
        author: '엄마',
        authorId: 'mom'
      }
    ]
  };
}

/**
 * 모든 데이터 삭제
 */
export function clearAllData() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    console.log('✅ 모든 데이터 삭제됨');
    return true;
  } catch (error) {
    console.error('❌ 삭제 오류:', error);
    return false;
  }
}

/**
 * 데이터 내보내기
 * @param {Object} data
 * @returns {Blob}
 */
export function exportData(data) {
  const exportObj = {
    ...data,
    exportDate: new Date().toISOString()
  };
  return new Blob([JSON.stringify(exportObj, null, 2)], {
    type: 'application/json'
  });
}

/**
 * 데이터 가져오기
 * @param {File} file
 * @returns {Promise<Object>}
 */
export function importData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);

        // Date 객체 복원
        if (data.blogPosts) {
          data.blogPosts = data.blogPosts.map(post => ({
            ...post,
            date: stringToDate(post.date)
          }));
        }

        if (data.budgetItems) {
          data.budgetItems = data.budgetItems.map(item => ({
            ...item,
            date: stringToDate(item.date)
          }));
        }

        if (data.schedules) {
          data.schedules = data.schedules.map(schedule => ({
            ...schedule,
            date: stringToDate(schedule.date)
          }));
        }

        resolve(data);
      } catch (error) {
        reject(new Error('파일 형식이 올바르지 않습니다.'));
      }
    };

    reader.onerror = () => {
      reject(new Error('파일을 읽을 수 없습니다.'));
    };

    reader.readAsText(file);
  });
}
