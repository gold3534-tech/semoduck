# 세모덕(Semoduck)

세모덕은 **"세상의 모든 덕질"**을 뜻하는 한국어 팬덤 커뮤니티 플랫폼입니다. 팬들은 관심사별 갤러리에서 덕질 이야기를 나누고, 굿즈 정보를 탐색하며, 교환/양도/나눔 같은 내부 유저거래 게시글을 올릴 수 있습니다.

GitHub description:
**A fandom community platform that connects fan discussions, goods reviews, marketplace posts, and external merchandise links.**

## 서비스 방향

세모덕은 커뮤니티를 중심에 두고 굿즈 탐색과 유저거래를 자연스럽게 연결하는 MVP입니다. 직접 결제, 배송, 정산 기능은 제공하지 않고, 공식몰/외부 판매처 링크와 사용자가 직접 등록한 내부 거래 게시글을 통해 팬덤 활동을 돕습니다.

- 팬덤별 갤러리와 게시글 중심의 커뮤니티
- 굿즈 검색, 추천, 상세 정보, 외부 구매 링크
- 교환/양도/나눔/판매를 위한 내부 유저거래 게시판
- 로컬 LLM 기반 태그 추출, 키워드 추출, 갤러리 요약
- Naver Shopping API, Coupang Partners API 추상화와 mock fallback
- 공식몰 링크는 관리자 수동 등록 방식
- 무단 크롤링, 중고거래 플랫폼 크롤링, 직접 결제 기능 미구현

## 주요 화면

### 홈

인기 갤러리, 추천 굿즈, 최근 인기 게시글, 유저거래 핫딜을 한 화면에서 보여주는 메인 대시보드입니다.

![세모덕 홈](public/readme/semoduck-home.png)

### 갤러리 목록

카테고리별 팬덤 갤러리를 탐색하고, 팔로워 수와 인기 순위를 기준으로 관심 갤러리를 찾을 수 있습니다.

![세모덕 갤러리 목록](public/readme/semoduck-gallery.png)

### 갤러리 상세

갤러리 최신글, AI 인기 키워드, 해당 갤러리 추천 굿즈를 함께 보여줍니다.

![세모덕 갤러리 상세](public/readme/semoduck-gallery-detail.png)

### 굿즈 검색

작품명, 캐릭터명, 굿즈명을 검색해 외부 상품과 추천 굿즈를 확인합니다. 외부 API 키가 없거나 호출에 실패하면 mock 데이터로 동작합니다.

![세모덕 굿즈 검색](public/readme/semoduck-search.png)

### 굿즈 상세

외부 상품 정보, 판매처, 가격, 구매 사이트 이동 버튼, 관련 커뮤니티 게시글을 함께 제공합니다.

![세모덕 굿즈 상세](public/readme/semoduck-product-detail.png)

### 유저거래

판매, 교환, 나눔 게시글을 모아보는 내부 게시판입니다. 거래 가능, 예약중, 거래완료 같은 상태를 구분합니다.

![세모덕 유저거래](public/readme/semoduck-market.png)

### 유저거래 상세

사용자가 올린 굿즈 이미지, 거래 상태, 작성자 정보, 관련 게시글을 확인할 수 있습니다. 실제 결제나 정산은 구현하지 않습니다.

![세모덕 유저거래 상세](public/readme/semoduck-market-detail.png)

### 향후 모바일 앱 목업

마지막 이미지는 추후 모바일 앱으로 확장할 때의 방향성을 담은 목업입니다. 홈, 갤러리, 굿즈 검색, 1:1 거래톡, 마이페이지를 모바일 중심 UX로 재구성하는 것을 목표로 합니다.

![세모덕 모바일 앱 목업](public/readme/semoduck-mobile-app-mockup.png)

## 기술 스택

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- lucide-react
- Supabase Auth and Postgres
- Next.js Route Handlers
- Ollama-compatible local LLM service with mock fallback

## 실행 방법

```bash
npm.cmd install
npm.cmd run dev
```

브라우저에서 `http://localhost:3000`을 엽니다.

## 환경 변수

`.env.example`을 참고해 `.env.local`을 만듭니다.

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.1
NAVER_CLIENT_ID=
NAVER_CLIENT_SECRET=
COUPANG_ACCESS_KEY=
COUPANG_SECRET_KEY=
COUPANG_PARTNER_ID=
```

## Supabase 설정

1. Supabase 프로젝트를 생성합니다.
2. Authentication > Providers에서 Google provider를 켭니다.
3. Redirect URL에 `http://localhost:3000/auth/callback`을 추가합니다.
4. 새 프로젝트는 SQL Editor에서 `supabase/schema.sql`, `supabase/seed.sql`을 순서대로 실행합니다.
   기존 프로젝트는 추가로 `supabase/comment-count-trigger.sql`을 한 번 실행해 댓글 집계를 원자적으로 전환합니다.
5. Supabase URL과 anon key를 `.env.local`에 입력합니다.

## 데모 계정 생성

실제 Supabase Auth 계정과 기본 데이터를 만들려면 로컬 `.env.local`에 service role key를 추가한 뒤 seed 스크립트를 실행합니다.

```env
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

```bash
npm.cmd run seed:auth
```

생성되는 데모 계정:

```txt
gold3534@gmail.com / admin1234
gold3534+sanrio@gmail.com / semo1234
gold3534+pokemon@gmail.com / semo1234
gold3534+onepiece@gmail.com / semo1234
gold3534+webtoon@gmail.com / semo1234
gold3534+bts@gmail.com / semo1234
gold3534+stellive@gmail.com / semo1234
gold3534+lol@gmail.com / semo1234
gold3534+market@gmail.com / semo1234
```

`SUPABASE_SERVICE_ROLE_KEY`는 로컬 seed 용도로만 사용하고 브라우저 코드에 노출하지 않습니다.

## AI 기능

`/api/ai/extract-tags`, `/api/ai/extract-product-keywords`, `/api/ai/summarize-gallery`는 Ollama가 있으면 JSON 응답을 시도하고, 없거나 실패하면 안전한 mock JSON을 반환합니다.

## 외부 상품 API/mock 처리

`/api/products/external-search`는 Naver Shopping API 키가 있으면 실제 API를 호출하고 내부 offer 형태로 정규화합니다. 키가 없거나 호출이 실패하면 mock offer를 반환합니다. Coupang Partners API와 공식몰 링크는 직접 결제 없이 외부 링크를 제공하는 구조로 확장합니다.

## 유저거래 플랫폼 정책

세모덕은 당근마켓, 번개장터, 중고나라 같은 중고거래 플랫폼을 무단 크롤링하지 않습니다. 외부 검색 링크, 공식몰/제휴 링크, 사용자 제출 링크, 내부 교환/양도/나눔/판매 게시글만 제공합니다.

## 주요 라우트

- `/`: 홈
- `/onboarding`: 관심사 선택
- `/galleries`: 갤러리 목록
- `/galleries/[slug]`: 갤러리 상세
- `/posts/[id]`: 게시글 상세
- `/posts/new`: 글쓰기와 AI 보조
- `/goods`: 굿즈 목록/검색
- `/goods/[id]`: 굿즈 상세
- `/market`: 유저거래
- `/mypage`: 마이페이지
- `/admin`: 관리자 mock 화면

MVP에서는 별도 컬렉션 페이지를 구현하지 않습니다.

## 향후 개선

- Supabase CRUD를 mock 데이터 대신 실제 테이블에 더 촘촘히 연결
- 관리자 role guard 강화
- React Query 또는 Zustand 도입 검토
- 실제 Naver Shopping API와 Coupang Partners API 연동 안정화
- 이미지 업로드를 Supabase Storage에 연결
- 테스트 자동화 확대
