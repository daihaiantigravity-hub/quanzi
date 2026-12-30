# Zishu vs MíngQuán — Feature Comparison

**Date**: December 30, 2024  
**Zishu version**: Live at https://zishu.vercel.app  
**MíngQuán version**: Local build at http://localhost:4173  
**Test viewport**: 390×844 (mobile)

---

## ✅ Parity Achieved

| Feature | Zishu | MíngQuán | Status |
|---------|-------|--------|--------|
| **Onboarding** | Language + Script selection | Language + Script selection | ✅ Match |
| **Home CTA** | "Start learning: HSK 1" | "Bắt đầu ngay" | ✅ Equivalent |
| **Goal Ring** | Shows percentage, goal text, 4/day target | Shows percentage, goal text | ✅ Match |
| **Streak Button** | "0" with flame icon → opens StreakDialog | "0" with flame icon → opens StreakDialog | ✅ Match |
| **Sets Tab** | Built-in/Custom tabs, HSK 1-6 cards | Built-in/Custom tabs, Cơ bản card | ✅ Match structure |
| **Set Preview Modal** | Title, description, chips, Progress %, buttons | Title, description, chips, Progress %, buttons | ✅ Match |
| **Character Preview Modal** | Character, pinyin, meaning, Học/Đóng buttons | Character, pinyin, meaning, Học/Đóng buttons | ✅ Match (just implemented) |
| **Avatar Drawer** | Opens from avatar button, Escape closes | Opens from avatar button, Escape closes | ✅ Match |
| **Settings Page** | Sections: Appearance, Practice, Stroke Appearance | Sections: Giao diện, Luyện tập, Kiểu nét, Chung, Thông tin | ✅ Match structure |
| **Dictionary Empty State** | 3 example groups (Pinyin/Hán/Nghĩa) | 3 example groups (Pinyin/Hán/Nghĩa) | ✅ Match |
| **Modal Escape Handling** | Escape closes modal, focus returns | Escape closes modal, focus returns | ✅ Match |
| **Text Cleanup** | Clean, natural language | Removed "国学", "Gói khởi đầu", "đã xác minh nét cục bộ" | ✅ Done |
| **Theme Default** | Rice Paper (#F7F3E8 / #111111) | Rice Paper (#F7F3E8 / #111111) | ✅ Match |

---

## ⚠️ Structural Differences (Intentional)

| Feature | Zishu | MíngQuán | Reason |
|---------|-------|--------|--------|
| **Default Language** | English | Vietnamese | Per `AGENTS.md` requirement |
| **Default Script** | Simplified | Simplified | ✅ Same |
| **Built-in Sets** | HSK 1-6 (3334 cards) | "Cơ bản" (13 cards) | MVP scope: local-first, no CDN |
| **Telemetry** | Optional analytics prompt | None | Per `AGENTS.md`: no telemetry |
| **Tutorial** | Interactive stroke drawing (一) | None | Out of MVP scope |
| **SRS Algorithm** | Zishu's proprietary | Custom (đúng/sai/lộn/vụng) | Per `DOMAIN.md` safety core |

---

## ❌ Missing Features in MíngQuán (Identified from Zishu)

### High Priority (UX Core)

| Feature | Zishu Behavior | MíngQuán Status | Action |
|---------|----------------|---------------|--------|
| **Progress Tab** | Shows goal gauge (0% of 100), date range, stats (Learned/Study Time/Streak), Today's Progress (Learn 0/4, Review), Most Missed | ❌ Missing | Implement Progress page with goal gauge, stats cards, review stats |
| **Avatar Drawer Content** | Profile edit ("U User Tap to edit profile"), Data Backup, Practice History, Mark as Learned, Help, Install App, Give Feedback | ⚠️ Partial (only Profile/Backup/History/Known chars) | Add Help, Install App prompts, Give Feedback links |
| **Search Characters** | Full-page search with pinyin/Chinese/English | ⚠️ Dictionary page exists but no search bar | Add search input to Dictionary page |
| **Set Progress Indicator** | "0%" badge on set cards | ❌ Missing | Add progress percentage to SetCard component |
| **Group Progress Cards** | "0/10 0%" on each group card in View All | ❌ Missing | Add progress stats to GroupCard |
| **Writing Session UI** | Shows "With hints/Outline only/From memory" banner, Practice Settings button, Erase/Next Step/Show All | ⚠️ WritingCanvas exists but incomplete UI | Complete WritingSession page with mode switcher, grading buttons |
| **Goal Edit Dialog** | "Edit Goal" button in Progress tab opens modal | ❌ Missing | Implement GoalDialog component |

### Medium Priority (Polish)

| Feature | Zishu Behavior | MíngQuán Status | Action |
|---------|----------------|---------------|--------|
| **Settings: Writing Mode** | "Guided (neat font)" with description "Stroke-by-stroke checking; each stroke turns into neat font" | ⚠️ Has "Chế độ nét" but different modes | Verify alignment with Zishu's 3 modes (Guided/Outline/Memory) |
| **Settings: Meaning Recall** | Toggle with description "Hide meanings during tests..." | ❌ Missing | Add Meaning Recall toggle |
| **Settings: Auto-Advance** | Toggle with description "Continue to next character automatically..." | ❌ Missing | Add Auto-Advance toggle |
| **Settings: Connected Strokes** | Dropdown "Everyday" (likely 草书/连笔 styles) | ❌ Missing | Add Connected Strokes picker |
| **Settings: Cards Per Group** | Slider "10" with description "Sets are split into groups of this size" | ❌ Missing | Add Cards Per Group slider |
| **Settings: Show Grid** | Toggle (checked by default) | ⚠️ Has "Hiển thị đường kẻ" toggle | ✅ Likely equivalent |
| **Settings: Stroke Appearance Section** | Exists (not fully explored) | ❌ Not verified | Check if MíngQuán's "Kiểu nét" covers this |

### Low Priority (Nice-to-Have)

| Feature | Zishu Behavior | MíngQuán Status | Action |
|---------|----------------|---------------|--------|
| **Theme Picker** | "Theme Duotone" button | ⚠️ Has "Giao diện" section but only theme presets | Verify if theme picker exists |
| **Background Color Picker** | "Rice Paper" button (opens color picker) | ⚠️ Only preset themes | Add custom background color picker |
| **Accent Color Picker** | "Black" button (opens color picker) | ⚠️ Only preset themes | Add custom accent color picker |
| **Swap Colors Button** | Swaps background ↔ accent | ❌ Missing | Add Swap Colors button |
| **Custom Sets Tab** | Shows user-created sets | ⚠️ Tab exists but empty | Verify Custom set creation flow |
| **Recent Sets** | Home tab shows "Recent Sets" section with HSK 1 card | ❌ Missing | Add Recent Sets carousel to Home |
| **Install App Prompt** | "Install Zishu Opens like an app, also without internet" in drawer | ❌ Missing | Add PWA install prompt |

---

## 🔧 Implementation Priority

### Phase B: Core UX (Must-Have)
1. **Progress Tab**
   - Goal gauge ring with edit button
   - Stats cards: Learned count, Study time, Streak
   - Today's Progress: Learn X/Y, Review stats
   - Most Missed section (empty state: "Chưa có thống kê. Luyện viết để xem tỷ lệ sai.")

2. **Avatar Drawer Polish**
   - Add "Help" button → opens Help page or modal
   - Add "Give Feedback" button → opens feedback form or mailto link
   - Add "Install App" prompt (if PWA enabled)

3. **Search Characters**
   - Add search input to Dictionary page
   - Support Pinyin, Chinese, Vietnamese search
   - Show results in grid with pinyin + meaning

4. **Set/Group Progress Indicators**
   - Add progress % badge to SetCard
   - Add "X/Y Z%" stats to GroupCard in View All

5. **Writing Session Completion**
   - Add mode switcher banner: "Với gợi ý / Chỉ viền / Thuộc lòng"
   - Add Practice Settings button
   - Complete grading flow with đúng/sai/lộn/vụng buttons
   - Add Erase/Next Step/Show All toolbar

### Phase C: Settings & Polish
6. **Settings Enhancements**
   - Add "Meaning Recall" toggle
   - Add "Auto-Advance" toggle
   - Add "Connected Strokes" picker (if needed)
   - Add "Cards Per Group" slider
   - Verify "Show Grid" toggle works
   - Add Stroke Appearance customizations

7. **Theme Customization**
   - Add custom Background Color picker
   - Add custom Accent Color picker
   - Add Swap Colors button

8. **Nice-to-Have**
   - Recent Sets carousel on Home
   - PWA Install prompt
   - Custom Sets creation flow

### Phase D: Verification
9. **Build and Test**
   - Run `npm run build && npm run preview`
   - Test all new features on 390×844 viewport
   - Verify Escape handling on new modals/dialogs
   - Check TypeScript strictness
   - Run accessibility audit

---

## 📸 Screenshots Reference

- `qa/home-390.png` — MíngQuán Home
- `qa/sets-390.png` — MíngQuán Sets
- `qa/zishu-tutorial-390.png` — Zishu Tutorial (stroke 一)
- `qa/zishu-tutorial-outline.png` — Zishu Tutorial (Outline mode)
- `qa/zishu-tutorial-showall.png` — Zishu Tutorial (Show All)
- `qa/zishu-sets-390.png` — Zishu Sets tab (HSK 1-6)
- `qa/zishu-home-390.png` — Zishu Home (goal ring, streak, search)
- `qa/zishu-sets-builtin.png` — Zishu Built-in Sets
- `qa/zishu-set-preview.png` — Zishu SetPreviewModal (HSK 1)
- `qa/zishu-writing-session.png` — Zishu Writing Session (那)
- `qa/zishu-group-detail.png` — Zishu Group Detail (HSK 1 Group 1)
- `qa/zishu-groups.png` — Zishu Groups View (12 groups)
- `qa/zishu-avatar-drawer.png` — Zishu Avatar Drawer (Profile, Data & Progress, Support)
- `qa/zishu-progress.png` — Zishu Progress Tab (goal gauge, stats, today's progress)
- `qa/zishu-settings-top.png` — Zishu Settings (top part, before navigation issue)
- `qa/zishu-settings-full.png` — Zishu Settings (full page)

---

## ✅ Next Steps

1. Review this comparison with the user
2. Confirm implementation priority
3. Implement Phase B features (Progress Tab, Avatar Drawer polish, Search, Progress indicators, Writing Session)
4. Commit all changes with detailed message referencing Phase A completion + Phase B plan
