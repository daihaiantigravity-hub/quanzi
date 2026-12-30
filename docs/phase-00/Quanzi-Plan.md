# MíngQuán · 全字 — Kế hoạch phát triển

**Toàn Tự · Từng nét, trọn chữ**

Ứng dụng luyện viết chữ Hán cho người Việt. Người học có thể viết ngay trong trình duyệt bằng bút, ngón tay hoặc chuột, lưu tiến độ trên thiết bị và tiếp tục học khi mất mạng.

## 1. Phân tích Zishu

[Ứng dụng](https://zishu.vercel.app/) · [Giới thiệu và ảnh giao diện chính thức](https://zishu.app/)

Zishu công bố ba vòng luyện viết, kiểm tra hướng và thứ tự nét, ôn tập ngắt quãng, mục tiêu, luyện không giới hạn, kiểm tra nhớ nghĩa, viết nối nét, bộ HSK, tra cứu và sao lưu. Chưa xác minh toàn bộ màn hình nội bộ hoặc mã nguồn. Các route, thuật toán chi tiết và cấu trúc dữ liệu dưới đây là đề xuất cho MíngQuán.

### Trang chủ và tìm kiếm

| Trang chủ | Tra cứu |
|---|---|
| ![Trang chủ](images/home14.webp) | ![Tìm kiếm](images/search14.webp) |

### Luyện viết trên máy tính

![Viết theo khung trên máy tính](images/web-computer.webp)

### Luyện viết trên điện thoại

![Viết theo trí nhớ trên Android](images/web-android.webp)

Ảnh tham khảo © Zishu. Bản gốc [Trang chủ](https://zishu.app/assets/site/home14-rice.webp) · [Tra cứu](https://zishu.app/assets/site/search14-rice.webp) · [Desktop](https://zishu.app/assets/site/web-computer-rice.webp) · [Android](https://zishu.app/assets/site/web-android-rice.webp).

Giữ nền giấy ngà, mực đen, viền mảnh, bo góc nhẹ và khoảng trắng rộng. Tránh gradient, bóng lớn và chi tiết trang trí gây phân tâm. Bảng viết chiếm phần lớn màn hình, công cụ chính dễ thao tác bằng một tay.

## 2. Định hướng sản phẩm

| Thuộc tính | Lựa chọn |
|---|---|
| Tên | MíngQuán · 全字 · Toàn Tự |
| Repository và package | `quanzi` |
| Người dùng | Người Việt học tiếng Trung |
| Thiết bị | Tablet và S Pen, điện thoại, desktop |
| Ngôn ngữ | Mặc định tiếng Việt, mở rộng Anh và Trung |
| Hệ chữ | Giản thể và Phồn thể |
| Nền tảng | Web và PWA trên Vercel |
| Tài khoản | Dùng ngay, không cần đăng nhập hay backend ở phiên bản đầu |
| Dữ liệu | IndexedDB, sao lưu JSON, hỗ trợ offline |

| Luyện viết 书写 | Nhận diện 识字 | Bút thuận 笔顺 |
|---|---|---|
| Tô theo nét | Nhận diện mặt chữ | Thứ tự nét |
| Viết theo khung | Nhớ Pinyin | Hướng nét |
| Viết theo trí nhớ | Nhớ nghĩa | Quy tắc viết |
| Luyện tự do | Phân biệt chữ tương tự | Animation từng nét |

## 3. Công nghệ

| Thành phần | Công nghệ và trách nhiệm |
|---|---|
| SPA | React, TypeScript, Vite và React Router |
| Giao diện | Tailwind CSS v4 cho bố cục, spacing, typography và responsive |
| Đồ họa | SCSS Modules cho bảng viết, lưới, SVG và animation |
| Trạng thái | Zustand cho phiên đang chạy, Dexie.js cho IndexedDB |
| Luyện viết | Hanzi Writer và dữ liệu nét cục bộ |
| Từ điển | CC-CEDICT Trung – Anh, nguồn riêng cho nghĩa Việt và âm Hán Việt |
| Tiện ích | Lucide React, i18next, Zod, date-fns |
| Offline | vite-plugin-pwa, Service Worker, Web App Manifest |
| Kiểm thử | Vitest, Testing Library, Playwright |

Tách [Tailwind v4](https://tailwindcss.com/docs/compatibility) và Sass thành hai luồng biên dịch. Đặt Tailwind trong file CSS riêng. Dùng CSS Variables để chia sẻ token, tránh dùng @apply trong SCSS Modules.

## 4. Khởi tạo dự án

Tham khảo [Vite](https://vite.dev/guide/) và [Tailwind cho Vite](https://tailwindcss.com/docs/installation/using-vite).

```bash
npm create vite@latest quanzi -- --template react-ts
cd quanzi
npm install
npm install tailwindcss @tailwindcss/vite
npm install -D sass
npm install react-router-dom zustand dexie dexie-react-hooks
npm install hanzi-writer
npm install lucide-react clsx tailwind-merge
npm install i18next react-i18next date-fns zod
npm install -D vite-plugin-pwa vitest jsdom
npm install -D @testing-library/react @testing-library/jest-dom @playwright/test
npm install -D prettier prettier-plugin-tailwindcss
```

Đăng ký tailwindcss() bên cạnh react() trong vite.config.ts. Thêm `@import "tailwindcss";` vào src/styles/tailwind.css và import file này cùng tokens.css, global.scss từ main.tsx. Chạy npm run dev và npm run build. Chuẩn bị dữ liệu nét trong bước riêng tại mục 12.

## 5. Kiến trúc

```mermaid
flowchart TD
  A["React UI"] --> B["Zustand và hooks"]
  B --> C["Writing Engine"]
  B --> D["Session và SRS"]
  B --> E["Dictionary Engine"]
  B --> F["Backup và Settings"]
  C --> G["Hanzi Writer"]
  G --> H["Stroke JSON"]
  D --> I["Repositories và Dexie"]
  F --> I
  E --> J["Từ điển và HSK"]
  K["Service Worker"] --> H
  K --> J
  K --> L["Tài nguyên ứng dụng"]
```

UI gọi hooks và dịch vụ nghiệp vụ. Repository quản lý truy vấn IndexedDB. SRS và engine viết độc lập với React. Adapter cho phép thay Hanzi Writer. Dữ liệu tĩnh có version riêng, tách khỏi tiến độ, sẵn sàng bổ sung đồng bộ về sau.

## 6. Danh sách màn hình

```mermaid
flowchart TD
  A["MíngQuán"] --> B["Trang chủ"]
  A --> C["Bộ chữ"]
  A --> D["Tiến độ"]
  A --> E["Cài đặt"]
  B --> F["Ôn tập hoặc luyện tự do"]
  B --> G["Tra cứu và mục tiêu"]
  C --> H["HSK, chủ đề, cá nhân"]
  H --> I["Chi tiết và chọn chữ"]
  F --> J["Phiên viết"]
  I --> J
  J --> K["Kết quả"]
  D --> L["Thống kê và lịch sử"]
  E --> M["Tùy chỉnh và sao lưu"]
```

### 6.1. Onboarding

| ID | Màn hình | Mục đích |
|---|---|---|
| ONB-01 | Welcome | Giới thiệu, cho phép bỏ qua |
| ONB-02 | Profile | Nhập tên |
| ONB-03 | Script | Chọn hệ chữ |
| ONB-04 | Level | Chọn trình độ |
| ONB-05 | Daily Goal | Chọn mục tiêu |
| ONB-06 | Tutorial | Viết chữ đầu tiên |

### 6.2. Trang chủ

| ID | Màn hình | Route |
|---|---|---|
| HOM-01 | Trang chủ | / |
| HOM-02 | Thiết lập mục tiêu | /goals |
| HOM-03 | Ôn tập hôm nay | /review |
| HOM-04 | Luyện tập không giới hạn | /practice |
| HOM-05 | Bộ chữ gần đây | /recent |

Hiển thị avatar, tên MíngQuán, chuỗi ngày học, lời chào theo giờ, nút ôn hôm nay, vòng tiến độ, luyện tự do, tìm kiếm và bộ chữ gần đây.

### 6.3. Bộ chữ

| ID | Màn hình | Route |
|---|---|---|
| SET-01 | Danh sách | /sets |
| SET-02 | HSK 3.0 | /sets/hsk |
| SET-03 | HSK cũ | /sets/hsk-legacy |
| SET-04 | HSK luyện viết | /sets/handwriting |
| SET-05 | Chủ đề | /sets/topics |
| SET-06 | Cá nhân | /sets/custom |
| SET-07 | Chi tiết | /sets/:id |
| SET-08 | Tạo mới | /sets/create |
| SET-09 | Chỉnh sửa | /sets/:id/edit |
| SET-10 | Chọn chữ luyện | /sets/:id/select |
| SET-11 | Cấu hình phiên | /sets/:id/session |

Khi dán “你好，我是越南人。我正在学习中文。”, lọc dấu câu, nhận diện chữ Hán, tách chữ đơn hoặc từ ghép, loại trùng, tra Pinyin và nghĩa, kiểm tra dữ liệu nét rồi cho phép chọn lại trước khi lưu.

### 6.4. Luyện viết

| ID | Màn hình hoặc trạng thái | Chức năng |
|---|---|---|
| WRT-01 | Session Setup | Cấu hình phiên |
| WRT-02 | Stroke Demonstration | Xem bút thuận |
| WRT-03 | Trace | Tô từng nét |
| WRT-04 | Outline | Viết theo chữ mờ |
| WRT-05 | Memory | Viết trên ô trống |
| WRT-06 | Review | Ôn chữ đã học |
| WRT-07 | Free Writing | Luyện tự do |
| WRT-08 | Writing Settings | Cài đặt nhanh |
| WRT-09 | Pause | Tạm dừng và tiếp tục |
| WRT-10 | Session Result | Tổng kết |
| WRT-11 | Retry Mistakes | Viết lại chữ sai |

Header có quay lại, tên bộ chữ, tiến độ và ba chấm chỉ vòng. Hiển thị Pinyin, nghĩa, bộ thủ và bảng viết. Công cụ gồm xóa, gợi ý nét tiếp theo, xem toàn chữ, cài đặt, bỏ qua, đánh dấu và xem chi tiết.

| Desktop và tablet ngang | Mobile và tablet dọc |
|---|---|
| Bảng viết bên trái | Pinyin và nghĩa phía trên |
| Thông tin và công cụ bên phải | Bảng viết ở giữa, công cụ phía dưới |

### 6.5. Từ điển

| ID | Màn hình | Route |
|---|---|---|
| DIC-01 | Tìm kiếm | /search |
| DIC-02 | Chi tiết chữ | /character/:char |
| DIC-03 | Từ ghép | /word/:id |
| DIC-04 | Thứ tự nét | /character/:char/strokes |
| DIC-05 | Yêu thích | /favorites |
| DIC-06 | Lịch sử tìm kiếm | /search/history |

Ví dụ **好 · hǎo · Hảo** — tốt, đẹp. 6 nét, bộ 女, cấu tạo 女 + 子. Hiển thị trạng thái học và hành động xem bút thuận, luyện viết, thêm vào bộ chữ. Hỗ trợ tìm 好, hao, hǎo, hao3, tốt, hảo, good và lọc chữ đã học.

### 6.6. Tiến độ

| ID | Màn hình | Route |
|---|---|---|
| PRO-01 | Tổng quan | /progress |
| PRO-02 | Lịch học | /progress/calendar |
| PRO-03 | Chữ đã học | /progress/learned |
| PRO-04 | Chữ thường sai | /progress/mistakes |
| PRO-05 | Lịch ôn | /progress/reviews |
| PRO-06 | Lịch sử phiên | /progress/history |
| PRO-07 | Chi tiết phiên | /progress/history/:id |

Theo dõi số chữ đã học, đã thuộc, đến hạn, chuỗi ngày học, tỷ lệ đúng, thời gian, số nét, biểu đồ hoạt động, tiến độ HSK và chữ thường sai.

### 6.7. Cài đặt

| ID | Màn hình | Route |
|---|---|---|
| CFG-01 | Chung | /settings |
| CFG-02 | Hồ sơ | /settings/profile |
| CFG-03 | Luyện viết | /settings/writing |
| CFG-04 | Ôn tập | /settings/review |
| CFG-05 | Giao diện | /settings/appearance |
| CFG-06 | Ngôn ngữ | /settings/language |
| CFG-07 | Sao lưu và khôi phục | /settings/backup |
| CFG-08 | Dữ liệu ngoại tuyến | /settings/offline |
| CFG-09 | Giới thiệu và bản quyền | /settings/about |

Tùy chọn hệ chữ, Pinyin, nghĩa, bộ thủ, kiểm tra thứ tự và hướng, độ nghiêm khắc, tốc độ animation, độ dày và kiểu bút, ô lưới, chỉ nhận bút, tự chuyển chữ, tự gợi ý sau nhiều lỗi và viết nối nét.

## 7. Design System — Giấy luyện chữ điện tử

| Token | Màu | Vai trò |
|---|---|---|
| Background | #F7F3E8 | Nền giấy |
| Surface | #FAF7EF | Card, dialog |
| Surface muted | #EAE6DC | Nền icon |
| Primary | #111111 | Nút chính, mực |
| Text | #191815 | Nội dung |
| Secondary | #706D65 | Nội dung phụ |
| Border | #D5D0C5 | Viền |
| Grid | #C9C4B9 | Ô viết |
| Outline | #D8D4CA | Chữ mờ |
| Accent | #A33B32 | Dấu triện |
| Success | #52775A | Đúng |
| Error | #B94B42 | Sai |

Dùng Inter cho UI và tiếng Việt, Noto Sans SC cho chữ Hán giao diện, Noto Serif SC cho chữ Hán kiểu sách, SVG cho nét luyện viết và serif tùy chỉnh cho logo.

| Kích thước | Giá trị |
|---|---|
| Đơn vị cơ sở | 4px |
| Padding mobile / desktop | 16px / 32px |
| Khoảng cách phần | 24px |
| Padding và bo góc card | 16px |
| Bo góc nút | 12px |
| Viền | 1px |
| Vùng chạm | 48px |
| Thanh điều hướng dưới | 72px |
| Chiều rộng nội dung tối đa | 720px |
| Bảng viết desktop | 420–560px |

| Theme | Nền | Mực |
|---|---|---|
| Rice Paper mặc định | #F7F3E8 | #111111 |
| White Paper | #FFFFFF | #111111 |
| Dark Ink | #191919 | #EAE6DC |
| Bamboo | #EDF1E8 | #26382B |

Điều hướng dưới gồm **Trang chủ · Bộ chữ · Tiến độ**. Cài đặt ở góc trên bên phải. Ẩn thanh điều hướng khi viết.

## 8. Cấu trúc source code

```text
quanzi/
  public/
    icons/  fonts/
    data/
      characters/  dictionary/  hsk/  topics/
      manifest.json
  scripts/
    prepare-characters.ts
    prepare-dictionary.ts
    prepare-hsk.ts
    validate-data.ts
  src/
    app/                 App.tsx, router.tsx, providers.tsx
    assets/
    components/          ui/, layout/, shared/
    features/
      onboarding/  home/  sets/  writing/  review/
      dictionary/  recognition/  progress/  goals/  backup/  settings/
    core/
      stroke-engine/  srs-engine/  session-engine/  dictionary-engine/
    database/            db.ts, schemas/, migrations/, repositories/
    stores/  hooks/  services/  workers/  types/  utils/
    locales/             vi/, en/, zh/
    styles/              tailwind.css, tokens.css, global.scss, _mixins.scss, themes/
    main.tsx
  tests/                 unit/, integration/, e2e/
  docs/
  AGENTS.md
  vite.config.ts
  tsconfig.json
  package.json
```

### Module luyện viết

```text
features/writing/
  components/
    WritingBoard/        WritingBoard.tsx, WritingBoard.module.scss
    WritingGrid/  WritingToolbar/  WritingHeader/
    CharacterInfo/  StageIndicator/  StrokeHint/
  pages/                 WritingPage.tsx, WritingResultPage.tsx
  hooks/                 useWritingBoard.ts, useStrokeEngine.ts, useWritingSession.ts
  stores/                writing.store.ts
  types/                 writing.types.ts
```

## 9. Stroke Engine — Lõi luyện viết

Dùng [Hanzi Writer](https://hanziwriter.org/docs.html) qua adapter cho MVP để tận dụng animation, quiz, callback và kiểm tra nét. Engine riêng cho phép tùy chỉnh sâu hơn nhưng cần thêm thời gian. Thử nghiệm độ dung sai và khả năng viết nối nét trước khi quyết định thay thế.

```typescript
export type WritingStage = 'trace' | 'outline' | 'memory';

export interface StrokeResult {
  strokeIndex: number;
  isCorrect: boolean;
  mistakes: number;
  hintsUsed: number;
  duration: number;
}

export interface QuizOptions {
  stage: WritingStage;
  onStroke: (result: StrokeResult) => void;
  onComplete: () => void;
}

export interface StrokeEngine {
  loadCharacter(character: string): Promise<void>;
  animateCharacter(): Promise<void>;
  animateStroke(strokeIndex: number): Promise<void>;
  startQuiz(options: QuizOptions): void;
  showOutline(): void;
  hideOutline(): void;
  showHint(): void;
  reset(): void;
  destroy(): void;
}
```

```mermaid
flowchart TD
  A["Chữ mới"] --> B["Trace · Tô theo nét"]
  B -->|Hoàn thành| C["Outline · Viết theo khung"]
  C -->|Hoàn thành| D["Memory · Tự viết"]
  D --> E{"Số lỗi"}
  E -->|"0"| F["Tăng cấp"]
  E -->|"1–2"| G["Giữ cấp, tối thiểu 1"]
  E -->|"≥ 3"| H["Giảm hai cấp và xếp học lại"]
  H --> B
  F --> I["Lưu và chuyển chữ"]
  G --> I
```

| Thuộc tính | Trace | Outline | Memory |
|---|---|---|---|
| Chữ mờ | Có | Có | Không |
| Animation nét tiếp | Có | Không | Không |
| Kiểm tra hướng và thứ tự | Có | Có | Có |
| Gợi ý thủ công | Có | Có | Có |
| Pinyin | Có | Có | Có |
| Nghĩa | Có | Có | Tùy chọn |
| Đánh giá SRS | Không | Không | Có |

Lưu lỗi riêng cho mỗi vòng. Khi chưa hoàn thành, tiếp tục vòng hiện tại. Dữ liệu strokes cung cấp đường SVG và medians mô tả đường tâm nét.

## 10. SRS Engine — Ôn tập ngắt quãng

| Cấp | Trạng thái | Ôn lại |
|---|---|---|
| 0 | Đang học | Trong phiên |
| 1 | Mới nhớ | 1 ngày |
| 2 | Đang ghi nhớ | 3 ngày |
| 3 | Đã nhớ | 7 ngày |
| 4 | Khá vững | 14 ngày |
| 5 | Thành thạo | 30 ngày |
| 6 | Ghi nhớ lâu dài | 60 ngày |

| Kết quả Memory | Xử lý đề xuất |
|---|---|
| Đúng, không gợi ý | Tăng một cấp, tối đa 6, tăng chuỗi đúng |
| Sai 1–2 nét | Giữ cấp, tối thiểu 1, đặt lại chuỗi đúng |
| Sai từ 3 nét | Giảm hai cấp, tối thiểu 0, đặt lại chuỗi và xếp học lại từ Trace |
| Dùng gợi ý | Không tính là hoàn toàn chính xác |
| Xem toàn bộ chữ | Xếp học lại |
| Bỏ qua | Không tăng cấp |
| Thoát giữa chừng | Lưu phiên hiện tại |
| Luyện tự do | Mặc định giữ nguyên SRS |

Chuyển ngày lúc 04:00 theo giờ địa phương. Lưu thời điểm dưới dạng Unix milliseconds. Mỗi phiên mặc định 10 chữ, có thể điều chỉnh. Lấy các chữ đến hạn, ưu tiên cấp thấp rồi hạn cũ nhất. Không tăng cấp nhiều lần trong ngày. Giới hạn số vòng học lại, giữ chữ chưa đạt trong danh sách cần ôn. Cấp 6 tiếp tục ôn định kỳ.

## 11. Dữ liệu

Dữ liệu tĩnh gồm vector chữ, từ điển, nghĩa Việt, âm Hán Việt, bộ thủ, HSK, chủ đề và quy tắc bút thuận. Dữ liệu động lưu trong IndexedDB với tên quanzi-db.

| Bảng | Khóa | Dữ liệu |
|---|---|---|
| profiles | id | Hồ sơ |
| settings | id | Cấu hình |
| characterProgress | character | Tiến độ chữ |
| wordProgress | wordId | Tiến độ từ ghép |
| customSets | id | Bộ chữ riêng |
| sessions | id | Phiên học |
| attempts | id | Kết quả viết |
| reviewLogs | id | Lịch sử SRS |
| dailyStats | date | Thống kê ngày |
| favorites | id | Yêu thích |
| goals | id | Mục tiêu |
| searchHistory | id | Lịch sử tra cứu |
| datasetVersions | id | Phiên bản dữ liệu |

Theo dõi 你, 好 và từ 你好 độc lập. Tách tiến độ viết 谢 và 謝 vì hai dạng có cấu trúc nét khác nhau.

```typescript
export interface CharacterProgress {
  character: string;
  status: 'new' | 'learning' | 'review' | 'mastered';
  stage: 1 | 2 | 3;
  srsLevel: number;
  nextReview: number | null;
  lastReviewed: number | null;
  createdAt: number;
  updatedAt: number;
  stats: {
    totalAttempts: number;
    totalMistakes: number;
    totalHints: number;
    correctStreak: number;
    totalWritingTime: number;
  };
}

export interface WritingAttempt {
  id: string;
  sessionId: string;
  character: string;
  stage: WritingStage;
  mistakes: number;
  hintsUsed: number;
  revealed: boolean;
  duration: number;
  completed: boolean;
  createdAt: number;
}
```

Sao lưu JSON kèm schemaVersion và thời điểm xuất. Kiểm tra bằng Zod, xử lý phiên bản cũ và hiển thị phạm vi thay đổi trước khi khôi phục. Không ghi đè dữ liệu nếu file lỗi.

## 12. Nguồn dữ liệu

| Nguồn | Mục đích | Ưu tiên |
|---|---|---|
| [Hanzi Writer](https://hanziwriter.org/) | Engine | P0 |
| [Hanzi Writer Data](https://github.com/chanind/hanzi-writer-data) | Vector nét | P0 |
| [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) | Nét, cấu tạo | P0 |
| [CC-CEDICT](https://www.mdbg.net/chinese/dictionary?page=cedict) | Trung – Anh | P0 |
| HSK 3.0, đề cương 2025 | Cấp 1–9 | P0 |
| HSK cũ | Cấp 1–6 | P1 |
| Từ điển Trung – Việt | Nghĩa tiếng Việt | P0 |
| Hán Việt | Âm Hán Việt | P1 |
| Bộ thủ | 214 bộ thủ | P1 |

Xác minh nguồn, phiên bản và điều kiện phân phối offline. Ghi nguồn và giấy phép trong ứng dụng. Tách danh sách từ vựng khỏi danh sách chữ yêu cầu viết. Cần chọn nguồn tiếng Việt có chất lượng, kiểm duyệt nghĩa trước khi phát hành. Script chuẩn hóa dữ liệu phải báo chữ thiếu nét hoặc thiếu nghĩa.

## 13. PWA và offline

| Tài nguyên | Chiến lược |
|---|---|
| HTML, CSS, JS, font, icon | Precache |
| Bài khởi đầu | Precache đủ từ và nét |
| Nét từng chữ | Cache First |
| Từ điển | Gói ngoại tuyến có phiên bản |
| HSK nâng cao | Tải theo bộ |
| Tiến độ | IndexedDB |
| Cập nhật | Đối chiếu phiên bản và kiểm tra gói |

Cho phép tải tất cả, HSK 1–3, từng cấp hoặc riêng từ điển. Hiển thị dung lượng, cập nhật và xóa dữ liệu tĩnh riêng khỏi tiến độ. Có thể tự tải nền sau lần mở đầu. Chỉ báo **Sẵn sàng ngoại tuyến** khi gói đã tải đủ và kiểm tra thành công. Hoãn kích hoạt bản cập nhật đến khi phiên học được lưu.

## 14. Mở rộng cho người Việt

### Quy tắc bút thuận

| Quy tắc | Ví dụ |
|---|---|
| Ngang trước, sổ sau | 十 |
| Phẩy trước, mác sau | 人 |
| Trên trước, dưới sau | 三 |
| Trái trước, phải sau | 明 |
| Ngoài trước, trong sau | 问 |
| Vào trong rồi đóng khung | 国 |
| Giữa trước, hai bên sau | 小 |

Mỗi bài có giải thích tiếng Việt, animation, ví dụ, luyện tập, kiểm tra và ngoại lệ đối chiếu dữ liệu nét chuẩn.

### Nhận diện mặt chữ

| Dạng bài | Ví dụ |
|---|---|
| Chọn nghĩa | 好 → Tốt |
| Chọn chữ | Nước → 水 |
| Chọn Pinyin | 人 → rén |
| Phân biệt chữ | 未 / 末 |
| Nhận diện bộ thủ | 好 → 女 |
| Nghe và viết | hǎo → 好 |
| Nhớ thứ tự | Chọn nét tiếp theo |

Nhóm dễ nhầm gồm 人 / 入, 大 / 太 / 犬, 土 / 士, 未 / 末, 日 / 目, 木 / 本 và 己 / 已 / 巳.

### Bút cảm ứng

Trong chế độ Pen Only chỉ nhận sự kiện bút. Ngăn cuộn trong bảng khi viết. Thử khả năng đặt tay lên màn hình và lực nhấn theo thiết bị. Hỗ trợ thay đổi độ dày, chuyển bút và ngón tay, thuận tay trái và toàn màn hình.

## 15. Roadmap

Ước lượng cho một developer có Codex hỗ trợ, chưa tính biên tập từ điển tiếng Việt quy mô lớn.

| Phase | Công việc | Ngày |
|---|---|---|
| 00 | Khảo sát Zishu và tài liệu | 1–2 |
| 01 | Khởi tạo và kiến trúc | 1 |
| 02 | Thử nghiệm Stroke Engine | 2–4 |
| 03 | Design System và layout | 2 |
| 04 | Ba vòng luyện viết | 3–5 |
| 05 | IndexedDB, SRS, phiên học | 3–4 |
| 06 | Trang chủ và bộ chữ | 3–4 |
| 07 | Từ điển, HSK, xử lý dữ liệu | 4–7 |
| 08 | Tiến độ và mục tiêu | 2–3 |
| 09 | Cài đặt và sao lưu | 2–3 |
| 10 | PWA và offline | 2–4 |
| 11 | Kiểm thử, tối ưu, triển khai | 3–5 |
| 12 | Nhận diện và bút thuận | 5–10 |

| Phiên bản | Phạm vi | Ước lượng cộng dồn |
|---|---|---|
| v0.1 | Demo viết tay | 3–7 ngày |
| v0.2 | Ba vòng và lưu tiến độ | 1–2 tuần |
| v0.5 | MVP dùng hằng ngày | 3–4 tuần |
| v1.0 | Nhóm tính năng chính tương tự Zishu | 6–9 tuần |
| v1.5 | Mở rộng cho người Việt | 8–11 tuần |

## 16. Thứ tự triển khai với Codex

```mermaid
flowchart TD
  A["M0 · Khảo sát và tài liệu"] --> B["M1 · Vite"]
  B --> C["M2 · Viết tay"]
  C --> D{"Chấm nét đạt yêu cầu?"}
  D -->|Chưa| C
  D -->|Đạt| E["M3 · Design System"]
  E --> F["M4 · Phiên viết"]
  F --> G["M5 · Database và SRS"]
  G --> H["M6 · Trang chủ và bộ chữ"]
  H --> I["M7 · Từ điển"]
  I --> J["M8 · Tiến độ và cài đặt"]
  J --> K["M9 · PWA và sao lưu"]
  K --> L["M10 · Kiểm thử và phát hành"]
```

### Bộ thử nghiệm M2

| Chữ | Nét | Mục tiêu |
|---|---|---|
| 一 | 1 | Hướng |
| 十 | 2 | Thứ tự |
| 人 | 2 | Phẩy, mác |
| 大 | 3 | Giao nét |
| 好 | 6 | Trái phải |
| 你 | 7 | Nét móc |
| 永 | 5 | Nhiều loại nét |
| 国 | 8 | Đóng khung |
| 学 | 8 | Trên dưới |
| 謝 | 17 | Phồn thể phức tạp |

### Nghiệm thu M2

- [ ] Viết bằng chuột.
- [ ] Viết bằng ngón tay.
- [ ] Viết bằng S Pen.
- [ ] Phát hiện ngược hướng.
- [ ] Phát hiện sai thứ tự.
- [ ] Chấp nhận sai lệch vị trí hợp lý.
- [ ] Chấp nhận sai lệch kích thước hợp lý.
- [ ] Chạy animation từng nét chuẩn.
- [ ] Hiển thị Outline.
- [ ] Hoạt động với ô trống Memory.
- [ ] Không cuộn trang khi viết.
- [ ] Giữ tiến độ khi đổi kích thước màn hình.
- [ ] Nạp dữ liệu mẫu cục bộ, không phụ thuộc CDN.

Nếu độ dung sai chưa đạt, điều chỉnh adapter hoặc thử engine riêng trước khi phát triển module phụ thuộc.

## 17. Kiểm thử

| Nhóm | Nội dung |
|---|---|
| Unit | SRS, mốc ngày, tính điểm, tách chữ, chuẩn hóa Pinyin |
| Integration | Repository, IndexedDB, lưu phiên, khôi phục và backup |
| E2E | Onboarding, hoàn thành bài, ôn tập, bộ chữ riêng, mất mạng |
| Visual | Các màn hình ngang và dọc, trạng thái trống và lỗi |
| Thiết bị | Android, Samsung S Pen, Windows |
| Hiệu năng | Độ trễ viết và tìm kiếm cục bộ |

Mục tiêu trên thiết bị thử nghiệm là phản hồi nét dưới 50 ms, animation hướng tới 60 FPS, tìm kiếm dưới 200 ms sau lập chỉ mục. Tránh nạp toàn bộ kho nét vào RAM. Kiểm tra refresh, cập nhật PWA và phục hồi phiên không làm mất tiến độ.

## 18. Tài liệu dự kiến cho Codex

| Tệp | Nội dung |
|---|---|
| AGENTS.md | Quy tắc làm việc |
| PROJECT_BRIEF.md | Tổng quan |
| PRD.md | Nghiệp vụ |
| ARCHITECTURE.md | Kiến trúc |
| DESIGN_SYSTEM.md | Quy chuẩn UI |
| SCREEN_INVENTORY.md | Màn hình, dialog, trạng thái |
| USER_FLOWS.md | Luồng thao tác |
| STROKE_ENGINE.md | Chấm nét |
| SRS_ENGINE.md | Thuật toán ôn |
| DATABASE.md | IndexedDB |
| DATA_SOURCES.md | Nguồn và giấy phép |
| OFFLINE_STRATEGY.md | Chiến lược offline |
| TEST_PLAN.md | Kiểm thử |
| IMPLEMENTATION_PLAN.md | Kế hoạch triển khai |
| TASKS.md | Theo dõi tiến độ |
| DECISIONS.md | Quyết định kiến trúc |

## 19. Kết luận và bước khởi động

Ưu tiên khảo sát các màn hình, dialog và trạng thái còn thiếu của Zishu ở Phase 00. Ghi rõ phần đã xác minh và phần đề xuất riêng. Sau đó khởi tạo Vite, thử 10 chữ trên thiết bị thực và đánh giá M2 trước khi mở rộng UI.

Phiên bản đầu chạy local-first trên Vercel, không cần backend. Chi phí hạ tầng có thể bằng 0 nếu đáp ứng hạn mức và điều kiện gói miễn phí. Đây là kế hoạch phát triển, chưa phải mã nguồn ứng dụng.
