# 가족 통합관리 시스템

가족의 일상을 함께 관리하는 통합 웹 애플리케이션입니다.

## 🚀 주요 기능

- **가족 블로그**: 가족 간의 소통을 위한 블로그 포스트 작성 및 공유
- **가계부**: 수입과 지출 관리, 월별 재정 현황 확인
- **일정표**: 가족 공동 캘린더와 일정 관리
- **재정현황**: 월별 재정 데이터 시각화
- **관리자 기능**: 사용자 관리 및 시스템 통계
- **Google Sheets 연동**: 가족 간 데이터 실시간 동기화

## 📁 프로젝트 구조

```
family-management-system/
├── index.html                 # 메인 HTML 파일
├── css/
│   └── styles.css            # 스타일시트
├── js/
│   ├── app.js                # 메인 애플리케이션 로직
│   ├── utils/                # 유틸리티 함수들
│   │   ├── uuid.js          # ID 생성
│   │   ├── date.js          # 날짜 처리
│   │   └── security.js      # 보안 (XSS 방지, 해싱)
│   ├── services/            # 서비스 계층
│   │   ├── auth.js          # 인증 관리
│   │   ├── storage.js       # 로컬 스토리지 관리
│   │   └── sheets.js        # Google Sheets 연동
│   ├── components/          # UI 컴포넌트
│   │   ├── modal.js         # 모달 관리
│   │   ├── notification.js  # 알림 시스템
│   │   └── card.js          # 카드 컴포넌트
│   └── modules/             # 기능 모듈
│       ├── blog.js          # 블로그 기능
│       ├── budget.js        # 가계부 기능
│       ├── schedule.js      # 일정 기능
│       ├── dashboard.js     # 대시보드
│       ├── admin.js         # 관리자 기능
│       └── finance.js       # 재정 현황
└── README.md
```

## 🔒 보안 개선 사항

### XSS 방지
- `innerHTML` 대신 `textContent` 사용
- 모든 사용자 입력값 검증 및 이스케이프 처리
- DOM 조작 시 안전한 메서드 사용

### 인증 강화
- SHA-256 해시를 이용한 비밀번호 저장
- 사용자 권한 기반 접근 제어 (RBAC)
- 세션 관리 개선

### 데이터 무결성
- 입력값 검증 (validateInput, validateNumber)
- 타입 안전성 확보
- 에러 핸들링 강화

## 🛠️ 리팩토링 내용

### 1. 모듈화
- 단일 파일(908줄) → 20개의 모듈로 분리
- ES6 모듈 시스템 도입
- 관심사의 분리 (Separation of Concerns)

### 2. 재사용성
- 공통 UI 컴포넌트 추출 (Modal, Card, Notification)
- 유틸리티 함수 중앙화
- 서비스 계층 분리

### 3. 유지보수성
- 명확한 디렉토리 구조
- 각 모듈의 단일 책임 원칙 (SRP)
- 코드 중복 제거

### 4. 코드 품질
- ID 충돌 문제 해결 (UUID 생성)
- 날짜 처리 표준화
- 동기화 로직 개선 (타임스탬프 기반 병합)

## 🎯 사용 방법

### 1. 로컬 실행

프로젝트를 웹 서버에서 실행해야 ES6 모듈이 정상 작동합니다.

#### Python 사용
```bash
python -m http.server 8000
```

#### Node.js 사용
```bash
npx http-server
```

#### VS Code Live Server
VS Code 확장 프로그램 "Live Server" 설치 후 실행

### 2. 로그인

데모 계정:
- **관리자**: admin / admin
- **아빠**: dad / dad
- **엄마**: mom / mom
- **아들**: son / son

### 3. Google Sheets 연동 (선택사항)

1. Google Apps Script로 웹 앱 생성
2. "Sheets 연결" 버튼 클릭
3. 웹 앱 URL 입력
4. "동기화" 버튼으로 데이터 동기화

## 🔧 기술 스택

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **아키텍처**: 모듈 패턴, MVC
- **스토리지**: LocalStorage
- **외부 연동**: Google Sheets (선택)

## 📊 개선 전후 비교

| 항목 | 개선 전 | 개선 후 |
|------|---------|---------|
| 파일 수 | 1개 (908줄) | 21개 (모듈화) |
| XSS 취약점 | 다수 | 제거됨 |
| ID 충돌 | 가능 | 불가능 (UUID) |
| 날짜 처리 | 불안정 | 안정적 |
| 코드 재사용성 | 낮음 | 높음 |
| 유지보수성 | 어려움 | 쉬움 |
| 보안 수준 | 낮음 | 중간 |

## 🚧 향후 개선 사항

### 단기
- [ ] 단위 테스트 추가
- [ ] 에러 바운더리 구현
- [ ] 로딩 인디케이터 추가

### 중기
- [ ] 서버 측 인증 구현
- [ ] 데이터베이스 통합
- [ ] PWA 지원

### 장기
- [ ] React/Vue로 마이그레이션
- [ ] 실시간 협업 기능
- [ ] 모바일 앱 개발

## 📝 라이선스

MIT License

## 👥 기여

이슈 제보 및 PR 환영합니다!
