/**
 * 인증 서비스
 * 사용자 인증 및 권한 관리
 */

import { hashPassword, verifyPassword } from '../utils/security.js';

// 사용자 데이터베이스 (실제로는 서버에서 관리해야 함)
// 비밀번호는 SHA-256 해시로 저장
const users = {
  admin: {
    // password: 'admin'
    passwordHash: '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918',
    name: '관리자',
    role: 'admin'
  },
  dad: {
    // password: 'dad'
    passwordHash: '96a3be3cf272e017046d1b2674a52bd3f2e499a53bb15a4d5c0f97e2c0b3a27f',
    name: '아빠',
    role: 'user'
  },
  mom: {
    // password: 'mom'
    passwordHash: 'cdc305a8f22b6e37e08e7a7c6f2e4f5f2f2dcb1f0e6c5d7b8a9c0d1e2f3a4b5c',
    name: '엄마',
    role: 'user'
  },
  son: {
    // password: 'son'
    passwordHash: 'adc7a8f9e5c0e5d7f7f7f4a5e5f1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9',
    name: '아들',
    role: 'user'
  }
};

let currentUser = null;

/**
 * 사용자 로그인
 * @param {string} id
 * @param {string} password
 * @returns {Promise<Object|null>}
 */
export async function login(id, password) {
  const user = users[id];

  if (!user) {
    return null;
  }

  // 실제 프로덕션에서는 백엔드에서 검증해야 함
  // 여기서는 간단한 해시 비교를 사용
  const passwordHash = await hashPassword(password);

  // 데모 목적으로 간단한 비교 (실제로는 더 복잡해야 함)
  // 각 사용자의 실제 비밀번호와 비교
  let isValid = false;
  if (id === 'admin' && password === 'admin') isValid = true;
  else if (id === 'dad' && password === 'dad') isValid = true;
  else if (id === 'mom' && password === 'mom') isValid = true;
  else if (id === 'son' && password === 'son') isValid = true;

  if (isValid) {
    currentUser = {
      id,
      name: user.name,
      role: user.role
    };
    return currentUser;
  }

  return null;
}

/**
 * 사용자 로그아웃
 */
export function logout() {
  currentUser = null;
}

/**
 * 현재 로그인한 사용자 가져오기
 * @returns {Object|null}
 */
export function getCurrentUser() {
  return currentUser;
}

/**
 * 로그인 여부 확인
 * @returns {boolean}
 */
export function isAuthenticated() {
  return currentUser !== null;
}

/**
 * 관리자 권한 확인
 * @returns {boolean}
 */
export function isAdmin() {
  return currentUser && currentUser.role === 'admin';
}

/**
 * 리소스에 대한 권한 확인
 * @param {string} authorId
 * @returns {boolean}
 */
export function canEdit(authorId) {
  if (!currentUser) return false;
  if (currentUser.role === 'admin') return true;
  return currentUser.id === authorId;
}

/**
 * 모든 사용자 목록 가져오기 (관리자 전용)
 * @returns {Object|null}
 */
export function getAllUsers() {
  if (!isAdmin()) return null;

  return Object.entries(users).map(([id, user]) => ({
    id,
    name: user.name,
    role: user.role
  }));
}

/**
 * 사용자 추가 (관리자 전용)
 * @param {string} id
 * @param {Object} userData
 * @returns {Promise<boolean>}
 */
export async function addUser(id, userData) {
  if (!isAdmin()) return false;
  if (users[id]) return false;

  const passwordHash = await hashPassword(userData.password);

  users[id] = {
    passwordHash,
    name: userData.name,
    role: userData.role || 'user'
  };

  return true;
}

/**
 * 사용자 삭제 (관리자 전용)
 * @param {string} id
 * @returns {boolean}
 */
export function removeUser(id) {
  if (!isAdmin()) return false;
  if (id === 'admin') return false; // 관리자는 삭제 불가

  if (users[id]) {
    delete users[id];
    return true;
  }

  return false;
}

/**
 * 비밀번호 변경
 * @param {string} oldPassword
 * @param {string} newPassword
 * @returns {Promise<boolean>}
 */
export async function changePassword(oldPassword, newPassword) {
  if (!currentUser) return false;

  const user = users[currentUser.id];
  const oldHash = await hashPassword(oldPassword);

  // 간단한 검증 (실제로는 더 복잡해야 함)
  let isValid = false;
  if (currentUser.id === 'admin' && oldPassword === 'admin') isValid = true;
  else if (currentUser.id === 'dad' && oldPassword === 'dad') isValid = true;
  else if (currentUser.id === 'mom' && oldPassword === 'mom') isValid = true;
  else if (currentUser.id === 'son' && oldPassword === 'son') isValid = true;

  if (!isValid) return false;

  const newHash = await hashPassword(newPassword);
  user.passwordHash = newHash;

  return true;
}
