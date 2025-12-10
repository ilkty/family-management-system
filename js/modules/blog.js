/**
 * 블로그 모듈
 * 가족 블로그 기능 관리
 */

import { generateId } from '../utils/uuid.js';
import { formatDate } from '../utils/date.js';
import { validateInput } from '../utils/security.js';
import { getCurrentUser, canEdit } from '../services/auth.js';
import { createListItem } from '../components/card.js';
import { showSuccess, showError } from '../components/notification.js';
import { confirmDialog } from '../components/modal.js';

let blogPosts = [];
let onDataChange = null;

/**
 * 블로그 모듈 초기화
 * @param {Array} posts
 * @param {Function} callback
 */
export function initBlog(posts, callback) {
  blogPosts = posts || [];
  onDataChange = callback;
}

/**
 * 블로그 포스트 목록 렌더링
 * @param {string} containerId
 */
export function renderBlogPosts(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = '';

  const sortedPosts = [...blogPosts].sort((a, b) => {
    const dateA = new Date(b.date || 0);
    const dateB = new Date(a.date || 0);
    return dateA - dateB;
  });

  sortedPosts.forEach(post => {
    const currentUser = getCurrentUser();
    const canEditPost = canEdit(post.authorId);

    const actions = [];
    if (canEditPost) {
      actions.push({
        text: '삭제',
        className: 'btn-danger',
        onClick: () => removePost(post.id)
      });
    }

    const item = createListItem({
      title: post.title || '제목없음',
      subtitle: post.content || '내용없음',
      meta: `작성자: ${post.author || '익명'} | 날짜: ${formatDate(post.date)}`,
      actions
    });

    container.appendChild(item);
  });

  if (sortedPosts.length === 0) {
    const emptyMessage = document.createElement('p');
    emptyMessage.textContent = '아직 작성된 블로그 포스트가 없습니다.';
    emptyMessage.style.textAlign = 'center';
    emptyMessage.style.color = '#999';
    emptyMessage.style.padding = '40px 20px';
    container.appendChild(emptyMessage);
  }
}

/**
 * 새 블로그 포스트 추가
 * @param {Object} postData
 * @returns {Object|null}
 */
export function addPost(postData) {
  const currentUser = getCurrentUser();
  if (!currentUser) {
    showError('로그인이 필요합니다.');
    return null;
  }

  // 입력 검증
  if (!validateInput(postData.title, { required: true, minLength: 1 })) {
    showError('제목을 입력해주세요.');
    return null;
  }

  if (!validateInput(postData.content, { required: true, minLength: 1 })) {
    showError('내용을 입력해주세요.');
    return null;
  }

  const newPost = {
    id: generateId(),
    title: postData.title.trim(),
    content: postData.content.trim(),
    author: currentUser.name,
    authorId: currentUser.id,
    date: new Date()
  };

  blogPosts.push(newPost);

  if (onDataChange) {
    onDataChange('blog', newPost);
  }

  showSuccess('블로그 포스트가 작성되었습니다.');
  return newPost;
}

/**
 * 블로그 포스트 삭제
 * @param {string} id
 */
export async function removePost(id) {
  const confirmed = await confirmDialog('정말로 이 포스트를 삭제하시겠습니까?');
  if (!confirmed) return;

  const index = blogPosts.findIndex(p => p.id === id);
  if (index !== -1) {
    blogPosts.splice(index, 1);

    if (onDataChange) {
      onDataChange('blogRemoved', id);
    }

    showSuccess('블로그 포스트가 삭제되었습니다.');
  }
}

/**
 * 블로그 포스트 가져오기
 * @returns {Array}
 */
export function getBlogPosts() {
  return blogPosts;
}

/**
 * 블로그 포스트 개수
 * @returns {number}
 */
export function getBlogCount() {
  return blogPosts.length;
}

/**
 * 블로그 포스트 설정
 * @param {Array} posts
 */
export function setBlogPosts(posts) {
  blogPosts = posts || [];
}
