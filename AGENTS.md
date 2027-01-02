# AGENTS.md — MíngQuán 明全

Đọc `docs/phase-00/README.md`, `HANDOFF.md`, `DELTA.md`, `DOMAIN.md`, `DESIGN.md`, `USER_FLOWS.md`, `ACCEPTANCE.md` và `GAPS.md` trước khi thay đổi hành vi sản phẩm.

## Quy ước kỹ thuật

- Stack: React + TypeScript + Vite + React Router + Tailwind CSS v4 + SCSS Modules + Zustand + i18next + Hanzi Writer.
- Tách biệt hoàn toàn Tailwind CSS (`src/styles/tailwind.css`) và Sass (`src/styles/*.scss`, `*.module.scss`). Dùng CSS Variables trong `src/styles/tokens.css`, **không** dùng `@apply` trong SCSS Modules.
- Giữ TypeScript `verbatimModuleSyntax` và `erasableSyntaxOnly`: dùng `import type`, dùng union type thay cho `enum`.
- Tách riêng 3 trục trạng thái phiên học theo `DOMAIN.md`: `sessionMode`, `stage`, `writingMode`.
- Mọi dữ liệu nét luyện viết trong MVP phải nạp cục bộ từ `/data/characters/*.json`, không phụ thuộc CDN.
- Ảnh trong `docs/phase-00/images/` chỉ dùng để đối chiếu thiết kế, không import hoặc copy vào bundle ứng dụng.
- Không cài telemetry hay đòi đăng nhập/tạo hồ sơ khi mở ứng dụng lần đầu.
- Mặc định UI tiếng Việt, hệ chữ Giản thể, theme Rice Paper (`#F7F3E8` / `#111111`).
- Khi tiếp tục tái tạo hoặc đối chiếu giao diện Zishu, dùng quy trình tại `.agents/skills/clone-website/SKILL.md` trong chính repo Quanzi. Giữ ứng dụng Vite hiện có; repo template Next.js nằm riêng ngoài Quanzi.
