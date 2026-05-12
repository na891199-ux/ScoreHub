# ScoreHub

Node.js + React 프로젝트입니다. Supabase REST와 실시간 DB를 사용하는 Supabase 클라이언트 기반 백엔드로 구성됩니다.

## 구조

- `backend/` - Express API 서버
- `frontend/` - Vite + React 클라이언트

## 시작하기

1. 루트에서 의존성 설치

   ```bash
   npm install
   ```

2. 환경 변수 파일 생성

   ```bash
   cp .env.example .env
   ```

3. 백엔드 개발 서버 실행

   ```bash
   npm --workspace backend run dev
   ```

4. 프론트엔드 개발 서버 실행

   ```bash
   npm --workspace frontend run dev
   ```

## 데이터베이스

Supabase를 사용하며, 백엔드에서는 `SUPABASE_URL`과 `SUPABASE_SERVICE_ROLE_KEY`를 설정해서 연결합니다.

환경 변수 예시:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=sb_secret_your_service_role_key
```

> 서비스 역할 키는 백엔드 전용이며 프론트엔드에 노출하면 안 됩니다.

