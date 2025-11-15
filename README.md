# Share Cost Planner - Backend

비용 플래너 애플리케이션의 백엔드 API 서버입니다.

## 🛠 Tech Stack

- **Framework**: Express.js
- **Language**: TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth
- **Deployment**: Vercel Serverless Functions (또는 별도 서버)

## 📋 Prerequisites

- Node.js v18 이상
- npm 또는 yarn
- Supabase 프로젝트 (URL 및 Service Role Key 필요)

## 🚀 Getting Started

### 1. 환경 변수 설정

\`.env.example\` 파일을 참고하여 \`.env\` 파일을 생성하세요:

\`\`\`bash
cp .env.example .env
\`\`\`

그리고 실제 값을 입력:

\`\`\`bash
SUPABASE_URL=your_supabase_url
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NODE_ENV=development
PORT=3001
FRONTEND_URL=http://localhost:3000
\`\`\`

### 2. 의존성 설치

\`\`\`bash
npm install
\`\`\`

### 3. 개발 서버 실행

\`\`\`bash
npm run dev
\`\`\`

서버가 [http://localhost:3001](http://localhost:3001)에서 실행됩니다.

## 📁 프로젝트 구조

\`\`\`
src/
├── index.ts          # Entry Point
├── routes/           # API Routes
│   ├── projects.ts
│   ├── categories.ts
│   └── expenses.ts
├── controllers/      # Business Logic
├── services/         # External Services
│   └── supabase.ts
├── middleware/       # Middleware
│   ├── auth.ts
│   └── error.ts
├── utils/            # Utilities
└── types/            # TypeScript Types
\`\`\`

## 🔌 API Endpoints

### 인증
- POST /api/auth/signup
- POST /api/auth/login
- POST /api/auth/logout

### 프로젝트
- GET /api/projects
- POST /api/projects
- GET /api/projects/:id
- PUT /api/projects/:id
- DELETE /api/projects/:id

### 멤버
- GET /api/projects/:id/members
- POST /api/projects/:id/invite
- POST /api/projects/:id/join

### 카테고리
- GET /api/projects/:id/categories
- POST /api/projects/:id/categories

### 비용 항목
- GET /api/projects/:id/expense-items
- POST /api/projects/:id/expense-items

자세한 API 문서는 \`TODO.md\` 파일을 참고하세요.

## 📝 개발 가이드

자세한 개발 가이드는 \`TODO.md\` 파일을 참고하세요.

## 🗄️ 데이터베이스

Supabase SQL Editor에서 다음 스키마를 생성해야 합니다:

- projects
- project_members
- categories
- expense_items
- actual_expenses
- expense_splits
- ad_views

자세한 스키마는 \`TODO.md\`의 "Phase 0: 데이터베이스 스키마 생성" 섹션을 참고하세요.

## 🔒 보안

- \`.env\` 파일은 절대 Git에 커밋하지 마세요
- \`SUPABASE_SERVICE_ROLE_KEY\`는 절대 노출하지 마세요
- 모든 API 엔드포인트에 인증 미들웨어 적용
- Supabase RLS로 2차 보안 확보

## 📚 문서

- [PRD](../PRD.md)
- [TODO 체크리스트](./TODO.md)

## 🚢 배포

### Vercel Serverless Functions
- Vercel에 배포 가능
- 환경 변수는 Vercel Dashboard에서 설정

### 별도 서버
- Railway, Render, Fly.io 등 사용 가능

---

**작성일**: 2025-11-15
