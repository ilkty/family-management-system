/**
 * 메인 애플리케이션
 * 모든 모듈 통합 및 초기화
 */

// Services
import { login, logout, getCurrentUser, isAdmin } from './services/auth.js';
import { saveData, loadData, createInitialData } from './services/storage.js';
import { getSheetsUrl, setSheetsUrl, testConnection, saveToSheets, loadFromSheets, parseSheetData, mergeById } from './services/sheets.js';

// Components
import { initModals, openModal, closeModal } from './components/modal.js';
import { showSuccess, showError, showInfo } from './components/notification.js';

// Modules
import { initBlog, renderBlogPosts, addPost, getBlogPosts, setBlogPosts } from './modules/blog.js';
import { initBudget, renderBudgetItems, addBudgetItem, getBudgetItems, setBudgetItems, updateBudgetStats } from './modules/budget.js';
import { initSchedule, renderCalendar, addSchedule, getSchedules, setSchedules } from './modules/schedule.js';
import { renderDashboard } from './modules/dashboard.js';
import { renderAdminPanel } from './modules/admin.js';
import { renderFinanceBoard } from './modules/finance.js';

// Utils
import { setTextContent } from './utils/security.js';

// ===== 전역 상태 =====
let appData = {
  blogPosts: [],
  budgetItems: [],
  schedules: []
};

// ===== 초기화 =====
function initApp() {
  console.log('🚀 가족 관리 시스템 시작');

  // 데이터 로드
  const savedData = loadData();
  if (savedData) {
    appData = savedData;
    console.log('✅ 기존 데이터 로드됨');
  } else {
    appData = createInitialData();
    saveData(appData);
    console.log('✅ 초기 데모 데이터 생성됨');
  }

  // 모듈 초기화
  initBlog(appData.blogPosts, handleDataChange);
  initBudget(appData.budgetItems, handleDataChange);
  initSchedule(appData.schedules, handleDataChange);

  // UI 초기화
  initModals();
  initEventListeners();

  // Sheets 상태 확인
  updateSheetsStatus();

  console.log('✅ 초기화 완료');
}

// ===== 데이터 변경 핸들러 =====
function handleDataChange(type, data) {
  // 로컬 저장
  appData.blogPosts = getBlogPosts();
  appData.budgetItems = getBudgetItems();
  appData.schedules = getSchedules();
  saveData(appData);

  // 관련 뷰 업데이트
  if (type === 'blog' || type === 'blogRemoved') {
    renderBlogPosts('blogPosts');
    renderDashboard(appData);
  }

  if (type === 'budget' || type === 'budgetRemoved') {
    renderBudgetItems('budgetItems');
    updateBudgetStats();
    renderFinanceBoard();
    renderDashboard(appData);
  }

  if (type === 'schedule' || type === 'scheduleRemoved') {
    renderCalendar('calendarView');
    renderDashboard(appData);
  }

  // Sheets 동기화 (삭제가 아닌 경우에만)
  if (type && !type.includes('Removed')) {
    const sheetsType = type;
    saveToSheets(sheetsType, data);
  }
}

// ===== 렌더링 =====
function renderAll() {
  renderDashboard(appData);
  renderBlogPosts('blogPosts');
  renderBudgetItems('budgetItems');
  renderCalendar('calendarView');
  renderFinanceBoard();

  const currentUser = getCurrentUser();
  if (currentUser && isAdmin()) {
    renderAdminPanel(appData);
  }
}

// ===== 탭 전환 =====
function showTab(section) {
  document.querySelectorAll('.content-section').forEach(s => {
    s.classList.remove('active');
  });

  document.querySelectorAll('.nav-tab').forEach(t => {
    t.classList.remove('active');
  });

  const targetSection = document.getElementById(section);
  if (targetSection) {
    targetSection.classList.add('active');
  }

  const targetTab = document.querySelector(`.nav-tab[data-section="${section}"]`);
  if (targetTab) {
    targetTab.classList.add('active');
  }
}

// ===== 인증 =====
async function handleLogin() {
  const idInput = document.getElementById('loginId');
  const pwInput = document.getElementById('loginPassword');

  const id = idInput.value.trim();
  const pw = pwInput.value;

  if (!id || !pw) {
    showError('아이디와 비밀번호를 입력해주세요.');
    return;
  }

  const user = await login(id, pw);

  if (user) {
    // UI 업데이트
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('mainApp').style.display = 'block';

    const welcomeMsg = document.getElementById('welcomeMessage');
    if (welcomeMsg) {
      setTextContent(welcomeMsg, user.name + '님 환영합니다!');
    }

    if (isAdmin()) {
      const adminBadge = document.getElementById('adminBadge');
      const adminTab = document.getElementById('adminTab');
      if (adminBadge) adminBadge.style.display = 'inline-block';
      if (adminTab) adminTab.style.display = 'block';
    }

    // 데이터 렌더링
    renderAll();

    showSuccess(`${user.name}님, 환영합니다!`);
  } else {
    showError('아이디 또는 비밀번호가 올바르지 않습니다.');
  }
}

function handleLogout() {
  logout();

  document.getElementById('loginScreen').style.display = 'block';
  document.getElementById('mainApp').style.display = 'none';

  const adminBadge = document.getElementById('adminBadge');
  const adminTab = document.getElementById('adminTab');
  if (adminBadge) adminBadge.style.display = 'none';
  if (adminTab) adminTab.style.display = 'none';

  document.getElementById('loginId').value = '';
  document.getElementById('loginPassword').value = '';

  showTab('dashboard');
  showInfo('로그아웃되었습니다.');
}

// ===== Sheets 연동 =====
function updateSheetsStatus() {
  const sheetsUrl = getSheetsUrl();
  const statusEl = document.getElementById('sheetsStatus');

  if (!statusEl) return;

  if (sheetsUrl) {
    setTextContent(statusEl, '📊 Google Sheets 연결됨 - 가족 간 데이터 공유 가능!');
    statusEl.className = 'sheets-status';
    testConnection();
  } else {
    setTextContent(statusEl, '📊 Google Sheets 연결 안됨 - "Sheets 연결" 버튼을 클릭하세요');
    statusEl.className = 'sheets-status disconnected';
  }
}

function handleSheetsConnect() {
  const url = prompt(
    'Google Apps Script 웹 앱 URL을 입력하세요:\n\n' +
    '예시: https://script.google.com/macros/s/ABC123.../exec'
  );

  if (url && url.includes('script.google.com/macros')) {
    setSheetsUrl(url);
    updateSheetsStatus();
    showSuccess('✅ Google Sheets URL이 저장되었습니다!\n\n이제 데이터가 Google Sheets와 동기화됩니다.');
  } else if (url) {
    showError('❌ 올바른 Google Apps Script URL을 입력해주세요.\n\n형식: https://script.google.com/macros/s/.../exec');
  }
}

async function handleSync() {
  const sheetsUrl = getSheetsUrl();

  if (!sheetsUrl) {
    showError('❌ Google Sheets URL을 먼저 설정해주세요.\n\n"📊 Sheets 연결" 버튼을 클릭하세요.');
    return;
  }

  try {
    showInfo('동기화 중...');

    const sheetData = await loadFromSheets();
    const parsedData = parseSheetData(sheetData);

    // 데이터 병합
    const mergedBlogs = mergeById(appData.blogPosts, parsedData.blogPosts);
    const mergedBudget = mergeById(appData.budgetItems, parsedData.budgetItems);
    const mergedSchedules = mergeById(appData.schedules, parsedData.schedules);

    // 상태 업데이트
    setBlogPosts(mergedBlogs);
    setBudgetItems(mergedBudget);
    setSchedules(mergedSchedules);

    appData.blogPosts = mergedBlogs;
    appData.budgetItems = mergedBudget;
    appData.schedules = mergedSchedules;

    saveData(appData);
    renderAll();

    showSuccess('🔄 동기화 완료!\n\nGoogle Sheets에서 최신 데이터를 불러왔습니다.');
  } catch (error) {
    console.error('동기화 오류:', error);
    showError('❌ 동기화 실패\n\n' + error.message);
  }
}

// ===== 모달 핸들러 =====
function handleNewPost() {
  openModal('blogModal');
}

function handleSavePost() {
  const titleInput = document.getElementById('blogTitle');
  const contentInput = document.getElementById('blogContent');

  const post = addPost({
    title: titleInput.value,
    content: contentInput.value
  });

  if (post) {
    closeModal('blogModal');
  }
}

function handleNewBudget() {
  openModal('budgetModal');
}

function handleSaveBudget() {
  const typeInput = document.getElementById('budgetType');
  const descInput = document.getElementById('budgetDescription');
  const amountInput = document.getElementById('budgetAmount');
  const categoryInput = document.getElementById('budgetCategory');

  const item = addBudgetItem({
    type: typeInput.value,
    description: descInput.value,
    amount: amountInput.value,
    category: categoryInput.value
  });

  if (item) {
    closeModal('budgetModal');
  }
}

function handleNewSchedule() {
  openModal('scheduleModal');

  // 오늘 날짜를 기본값으로 설정
  const dateInput = document.getElementById('scheduleDate');
  if (dateInput) {
    const today = new Date();
    dateInput.value = today.toISOString().split('T')[0];
  }
}

function handleSaveSchedule() {
  const titleInput = document.getElementById('scheduleTitle');
  const dateInput = document.getElementById('scheduleDate');
  const timeInput = document.getElementById('scheduleTime');
  const descInput = document.getElementById('scheduleDescription');

  const schedule = addSchedule({
    title: titleInput.value,
    date: dateInput.value,
    time: timeInput.value,
    description: descInput.value
  });

  if (schedule) {
    closeModal('scheduleModal');
  }
}

// ===== 이벤트 리스너 =====
function initEventListeners() {
  // 로그인
  const loginBtn = document.getElementById('loginBtn');
  if (loginBtn) {
    loginBtn.addEventListener('click', handleLogin);
  }

  const loginPassword = document.getElementById('loginPassword');
  if (loginPassword) {
    loginPassword.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') handleLogin();
    });
  }

  // 상단 버튼
  const logoutBtn = document.getElementById('btnLogout');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', handleLogout);
  }

  const sheetsBtn = document.getElementById('btnSheets');
  if (sheetsBtn) {
    sheetsBtn.addEventListener('click', handleSheetsConnect);
  }

  const syncBtn = document.getElementById('btnSync');
  if (syncBtn) {
    syncBtn.addEventListener('click', handleSync);
  }

  // 탭 전환
  document.querySelectorAll('.nav-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const section = tab.getAttribute('data-section');
      showTab(section);
    });
  });

  // 모달 오픈
  const newPostBtn = document.getElementById('btnNewPost');
  if (newPostBtn) {
    newPostBtn.addEventListener('click', handleNewPost);
  }

  const newBudgetBtn = document.getElementById('btnNewBudget');
  if (newBudgetBtn) {
    newBudgetBtn.addEventListener('click', handleNewBudget);
  }

  const newScheduleBtn = document.getElementById('btnNewSchedule');
  if (newScheduleBtn) {
    newScheduleBtn.addEventListener('click', handleNewSchedule);
  }

  // 모달 저장
  const savePostBtn = document.getElementById('btnSavePost');
  if (savePostBtn) {
    savePostBtn.addEventListener('click', handleSavePost);
  }

  const saveBudgetBtn = document.getElementById('btnSaveBudget');
  if (saveBudgetBtn) {
    saveBudgetBtn.addEventListener('click', handleSaveBudget);
  }

  const saveScheduleBtn = document.getElementById('btnSaveSchedule');
  if (saveScheduleBtn) {
    saveScheduleBtn.addEventListener('click', handleSaveSchedule);
  }

  // 페이지 종료 시 자동 저장
  window.addEventListener('beforeunload', () => {
    if (getCurrentUser()) {
      saveData(appData);
    }
  });
}

// ===== 앱 시작 =====
document.addEventListener('DOMContentLoaded', initApp);
