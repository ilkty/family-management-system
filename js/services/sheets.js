/**
 * Google Sheets 연동 서비스
 * 외부 스토리지와의 동기화 관리
 */

const SHEETS_URL_KEY = 'sheetsApiUrl';

/**
 * Sheets API URL 가져오기
 * @returns {string|null}
 */
export function getSheetsUrl() {
  return localStorage.getItem(SHEETS_URL_KEY);
}

/**
 * Sheets API URL 저장
 * @param {string} url
 */
export function setSheetsUrl(url) {
  if (!url) {
    localStorage.removeItem(SHEETS_URL_KEY);
    return;
  }
  localStorage.setItem(SHEETS_URL_KEY, url);
}

/**
 * 연결 테스트
 * @param {string} url
 * @returns {Promise<boolean>}
 */
export async function testConnection(url = null) {
  const apiUrl = url || getSheetsUrl();
  if (!apiUrl) return false;

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'test' })
    });

    const result = await response.json();
    return result.success === true;
  } catch (error) {
    console.error('❌ 연결 테스트 오류:', error);
    return false;
  }
}

/**
 * Sheets에 데이터 저장
 * @param {string} type
 * @param {Object} data
 * @returns {Promise<boolean>}
 */
export async function saveToSheets(type, data) {
  const apiUrl = getSheetsUrl();
  if (!apiUrl) {
    console.log('Google Sheets URL이 설정되지 않음');
    return false;
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'save', type, data })
    });

    const result = await response.json();

    if (result.success) {
      console.log('✅ Google Sheets 저장 성공:', type);
      return true;
    }

    console.error('❌ Sheets 저장 실패:', result.error);
    return false;
  } catch (error) {
    console.error('❌ Sheets 저장 오류:', error);
    return false;
  }
}

/**
 * Sheets에서 데이터 로드
 * @returns {Promise<Object|null>}
 */
export async function loadFromSheets() {
  const apiUrl = getSheetsUrl();
  if (!apiUrl) {
    throw new Error('Google Sheets URL이 설정되지 않았습니다.');
  }

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'load' })
    });

    const result = await response.json();

    if (result.success && result.data) {
      return result.data;
    }

    throw new Error(result.error || '데이터를 불러올 수 없습니다.');
  } catch (error) {
    console.error('❌ Sheets 로드 오류:', error);
    throw error;
  }
}

/**
 * Sheet 데이터 파싱
 * @param {Array} sheetData
 * @returns {Object}
 */
export function parseSheetData(sheetData) {
  const blogPosts = [];
  const budgetItems = [];
  const schedules = [];

  (sheetData || []).slice(1).forEach((row) => {
    if (row[1] && row[2]) {
      try {
        const data = JSON.parse(row[2]);

        if (row[1] === 'blog') {
          blogPosts.push({
            ...data,
            date: new Date(data.date)
          });
        } else if (row[1] === 'budget') {
          budgetItems.push({
            ...data,
            date: new Date(data.date)
          });
        } else if (row[1] === 'schedule') {
          schedules.push({
            ...data,
            date: new Date(data.date)
          });
        }
      } catch (e) {
        console.error('데이터 파싱 오류:', e);
      }
    }
  });

  return { blogPosts, budgetItems, schedules };
}

/**
 * 데이터 병합 (ID 기반)
 * 타임스탬프가 최신인 항목을 우선
 * @param {Array} existing
 * @param {Array} incoming
 * @returns {Array}
 */
export function mergeById(existing, incoming) {
  const map = new Map();

  // 기존 데이터 추가
  existing.forEach(item => {
    map.set(item.id, item);
  });

  // 새로운 데이터로 업데이트 또는 추가
  incoming.forEach(item => {
    const existingItem = map.get(item.id);

    if (!existingItem) {
      // 새 항목 추가
      map.set(item.id, item);
    } else {
      // 더 최신 데이터로 업데이트
      const existingDate = new Date(existingItem.date || 0);
      const incomingDate = new Date(item.date || 0);

      if (incomingDate > existingDate) {
        map.set(item.id, item);
      }
    }
  });

  return Array.from(map.values());
}
