# Festival Map Korea

한국의 축제를 지도 기반으로 탐색하는 Next.js MVP입니다.  
사용자는 지도로 축제를 보고, 지역/날짜/상태/키워드로 필터링하고, 현재 지도 영역 기준 목록을 확인하며, 상세 페이지에서 핵심 정보를 살펴볼 수 있습니다.

로컬 MVP는 안정성과 개발 속도를 우선해 `MockFestivalProvider + SQLite + Prisma` 조합으로 동작합니다.  
데이터 계층은 provider abstraction으로 분리해 두어서 이후 Korea Tourism Organization TourAPI로 교체하기 쉽도록 구성했습니다.

## 주요 기능

- 지도 중심 홈 화면
- 지도 마커와 리스트 선택 상태 동기화
- 지역, 날짜 범위, 상태, 키워드 필터
- 현재 지도 영역 기준 목록 동기화 토글
- 정렬 옵션
  - 최신 시작일순
  - 마감 임박순
  - 가나다순
- 모바일 하단 시트형 리스트
- 축제 상세 페이지
- mock 데이터 시드 파이프라인
- 쿼리스트링 기반 필터 공유

## 기술 스택

- Next.js 16 App Router
- TypeScript
- Tailwind CSS v4
- shadcn 스타일의 재사용 UI 컴포넌트
- Prisma ORM
- SQLite
- TanStack React Query
- Zod
- date-fns
- Leaflet + OpenStreetMap

## 프로젝트 구조

```text
app/
  api/festivals/
  festivals/[slug]/
components/
  festival/
  filters/
  map/
  providers/
  ui/
data/
  mock-festivals.ts
lib/
  festival/
  map/
  validation/
server/
  db/
  providers/
  repositories/
  services/
prisma/
  schema.prisma
  bootstrap.ts
  seed.ts
```

## 로컬 실행 방법

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 준비

기본 로컬 개발용 `.env`는 이미 포함되어 있습니다. 새 환경에서 시작할 때는 `.env.example`를 참고하세요.

```env
DATABASE_URL="file:./dev.db"
FESTIVAL_PROVIDER="mock"
NEXT_PUBLIC_MAP_PROVIDER="leaflet"
TOUR_API_KEY=""
```

### 3. Prisma Client 생성

```bash
npm run db:generate
```

### 4. 로컬 SQLite 테이블 생성

```bash
npm run db:push
```

참고:

- 현재 프로젝트는 로컬 MVP 부트스트랩 안정성을 위해 `prisma/bootstrap.ts`에서 SQLite 테이블을 생성합니다.
- Prisma 스키마는 그대로 유지하고 있으므로, 이후 PostgreSQL 전환 시 Prisma migration 중심으로 다시 연결하기 쉽습니다.

### 5. 목 데이터 시드

```bash
npm run db:seed
```

기본 시드 데이터:

- 총 52개 mock 축제
- 서울, 경기, 강원, 부산, 제주, 전주, 경주, 여수, 세종, 안동, 포천, 태안, 서산, 창원 등 더 넓은 지역 포함
- 진행중 / 예정 / 종료 상태가 모두 나오도록 상대 날짜 기반으로 생성

### 6. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 아래 주소를 열면 됩니다.

- [http://localhost:3000](http://localhost:3000)

## 자주 쓰는 명령어

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm run db:generate
npm run db:push
npm run db:seed
```

## 데이터 모델

현재 핵심 모델은 다음과 같습니다.

### Festival

- id
- source
- externalId
- title
- slug
- summary
- description
- region
- subRegion
- address
- venueName
- latitude
- longitude
- startDate
- endDate
- status
- thumbnailUrl
- homepageUrl
- phone
- isFree
- category
- rawPayload
- createdAt
- updatedAt

### FestivalTag

- id
- festivalId
- label

상태값은 저장도 하지만, 서비스 계층에서 날짜를 기준으로 다시 계산해 UI/응답이 항상 최신 상태를 반영하도록 했습니다.

## 필터링 로직

다음 helper 함수는 순수 함수로 분리되어 있어 테스트나 재사용이 쉽습니다.

- `getFestivalStatus`
- `filterFestivalsByStatus`
- `filterFestivalsByKeyword`
- `filterFestivalsByRegion`
- `filterFestivalsByDateRange`
- `filterFestivalsByMapBounds`
- `sortFestivals`
- `applyFestivalFilters`

위 파일 위치:

- [`lib/festival/status.ts`](./lib/festival/status.ts)
- [`lib/festival/filtering.ts`](./lib/festival/filtering.ts)

## Provider Abstraction

핵심 인터페이스:

```ts
interface FestivalProvider {
  source: "mock" | "tourapi";
  fetchFestivals(): Promise<FestivalInput[]>;
}
```

구현체:

- `MockFestivalProvider`
- `PlaceholderTourApiProvider`

관련 파일:

- [`server/providers/festival-provider.ts`](./server/providers/festival-provider.ts)
- [`server/providers/mock-festival-provider.ts`](./server/providers/mock-festival-provider.ts)
- [`server/providers/tour-api-provider.ts`](./server/providers/tour-api-provider.ts)

## Mock Provider에서 TourAPI로 전환하는 방법

현재 기본값은 `FESTIVAL_PROVIDER="mock"` 입니다.

TourAPI로 바꾸려면:

1. `.env`에 `TOUR_API_KEY`를 설정합니다.
2. `FESTIVAL_PROVIDER="tourapi"`로 변경합니다.
3. [`server/providers/tour-api-provider.ts`](./server/providers/tour-api-provider.ts)에 실제 fetch 및 응답 매핑 로직을 구현합니다.
4. TourAPI 원본 응답을 `FestivalInput` 형태로 정규화합니다.
5. 다시 `npm run db:seed`를 실행해 데이터를 적재합니다.

권장 확장 방향:

- TourAPI 응답 캐싱 레이어 추가
- ingestion 시 중복 제거 기준을 `source + externalId`로 유지
- 대표 이미지/전화번호/홈페이지 누락값 보정 규칙 추가
- 운영용 PostgreSQL 전환 후 Prisma migration 활성화

## 지도 추상화

현재는 MVP 실행 편의성을 위해 `Leaflet + OpenStreetMap`을 사용합니다.

관련 구조:

- `components/map/festival-map.tsx`
- `components/map/leaflet-festival-map.tsx`
- `components/map/types.ts`
- `lib/map/types.ts`

향후 Naver Maps 또는 Kakao Maps로 교체할 때는:

- 같은 props 계약을 유지한 새 map provider 컴포넌트를 추가하고
- wrapper에서 provider를 스위치하면 됩니다.

## API 엔드포인트

### `GET /api/festivals`

지원 파라미터:

- `region`
- `startDate`
- `endDate`
- `status`
- `keyword`
- `sort`
- `syncMap`
- `northEastLat`
- `northEastLng`
- `southWestLat`
- `southWestLng`

### `GET /api/festivals/[slug]`

- 축제 상세 정보 반환

응답은 Zod 스키마로 검증 가능한 형태로 통일했습니다.

## UI 포인트

- 데스크톱: 좌측 리스트 + 우측 지도
- 모바일: 지도 위 하단 시트형 리스트
- 상태 배지: `진행중 / 예정 / 종료`
- 필터 변경 시 목록과 마커 동기화
- 마커 클릭 시 리스트 하이라이트
- 상세 페이지에 지도 미리보기 제공

## 품질 체크

아래 검증을 통과했습니다.

```bash
npm run db:generate
npm run db:push
npm run db:seed
npm run typecheck
npm run lint
npm run build
```

## Render 무료 배포

이 프로젝트는 루트의 [`render.yaml`](./render.yaml) 기준으로 Render 무료 웹 서비스에 바로 연결할 수 있게 준비되어 있습니다.

### 배포 방식

1. 현재 프로젝트를 GitHub, GitLab, 또는 Bitbucket 저장소에 올립니다.
2. Render에서 `New + Blueprint` 또는 `New + Web Service`를 선택합니다.
3. 저장소를 연결하면 Render가 `render.yaml`을 읽어 다음 설정으로 배포합니다.

- Free Node web service
- build 시점에 `db:generate`, `db:push`, `db:seed`, `build` 순으로 실행
- mock provider + SQLite 기반 읽기 전용 데이터로 시작

### Render 환경 변수

`render.yaml`에 기본값을 포함해 두었습니다.

- `DATABASE_URL=file:./dev.db`
- `FESTIVAL_PROVIDER=mock`
- `NEXT_PUBLIC_MAP_PROVIDER=leaflet`
- `TOUR_API_KEY=""`

### 무료 플랜에서 알아둘 점

- Free web service는 일정 시간 유휴 상태가 되면 슬립될 수 있습니다.
- Free web service의 로컬 파일시스템은 영구 저장소가 아닙니다.
- 이 프로젝트는 현재 mock 데이터를 배포 빌드 시점에 다시 시드하는 방식이라, MVP 데모/포트폴리오 용도로는 무료 플랜에서도 운영이 가능합니다.
- 실제 운영 데이터까지 오래 유지하려면 SQLite 대신 Render Postgres 또는 외부 PostgreSQL로 전환하는 것이 안전합니다.

### 직접 공개 배포를 마무리하려면

현재 워크스페이스에는 Git 원격 저장소 연결이 없으므로, Render에서 실제 `onrender.com` 주소까지 만들려면 저장소 URL이 하나 필요합니다.

- 새 GitHub 저장소를 만들어 연결
- 또는 이미 사용하는 저장소로 옮겨서 Render에 연결

저장소만 준비되면 그 다음 단계는 이어서 바로 마무리할 수 있습니다.

## 향후 로드맵

- TourAPI 실연동 및 주기적 ingestion
- 지도 bounds 기반 서버 쿼리 최적화
- 다중 이미지 갤러리
- 북마크/공유 기능
- 사용자 위치 기반 "내 주변 축제"
- PostgreSQL 전환 및 운영용 migration 체계
- 간단한 관제용 데이터 검수 화면

## 주의 사항

- 이 MVP는 Naver 검색 결과 페이지 스크래핑에 의존하지 않습니다.
- 기본 데이터는 mock이지만 구조는 실제 공공 API 전환을 염두에 두고 설계했습니다.
- 현재 상세 텍스트와 이미지 일부는 mock-safe 예시 데이터입니다.
