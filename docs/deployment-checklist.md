# 세모덕 배포 체크리스트

## 1. Supabase 스키마

SQL Editor에서 다음 파일을 순서대로 실행합니다.

1. `supabase/comment-count-trigger.sql`
2. `supabase/external-links-and-media-assets.sql`

두 스크립트는 재실행해도 안전하도록 작성되어 있습니다.

## 2. 연결 확인과 이미지 이전

```bash
pnpm run check:supabase
pnpm run migrate:public-images
```

`app-assets` 버킷에 기존 이미지가 생성되고 화면에서 열리는지 확인합니다. 확인 전에는 로컬 `public` 원본을 삭제하지 않습니다.

## 3. Storage 이미지 활성화

배포 환경에 다음 값을 설정하고 다시 빌드합니다.

```env
NEXT_PUBLIC_USE_STORAGE_ASSETS=true
```

문제가 생기면 값을 `false`로 바꾸면 기존 로컬 이미지로 즉시 복귀합니다.

## 4. 미사용 이미지 정리

기본적으로 연결되지 않은 지 24시간이 지난 이미지만 대상으로 합니다. 첫 명령은 삭제 없는 미리보기입니다.

```bash
pnpm run cleanup:orphan-media
pnpm run cleanup:orphan-media -- --apply
```

보관 시간을 바꾸려면 `ORPHAN_MEDIA_RETENTION_HOURS`를 설정합니다.

## 5. 최종 검증

```bash
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm run test:smoke
```

글과 마켓 이미지 업로드, `/go/{ID}` 상품 링크, 댓글 수, 로그인, 관리자 상품 등록을 수동으로 한 번씩 확인합니다.
