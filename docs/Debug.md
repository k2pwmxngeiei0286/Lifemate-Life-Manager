# Debug Guide & Known Issues Tracker

เอกสารนี้จัดทำขึ้นเพื่อให้ **AI Agents** และนักพัฒนาใช้อ่านเพื่อตรวจสอบ วิเคราะห์สาเหตุ (Root Cause) และแก้ไขจุดบกพร่องของโปรเจกต์ **Lifemate Life Manager** ได้อย่างรวดเร็วและสอดคล้องกับกฎระเบียบของโปรเจกต์ ([AGENTS.md](../AGENTS.md))

---

## 1. ประเด็นและข้อจำกัดที่ยังเปิดอยู่ (Active Constraints & Environment Notes)

รายการด้านล่างคือขอบเขตทางสภาพแวดล้อมและการออกแบบปัจจุบัน (ไม่ควรถือเป็น Bug ที่ต้องรื้อแก้โดยไม่มี Requirement จากผู้ใช้ ตาม **Rule 8**):

| รหัส | ระดับ | หมวดหมู่ | ตำแหน่งไฟล์ / สัญลักษณ์ | รายละเอียดและสถานะปัจจุบัน |
| :--- | :---: | :--- | :--- | :--- |
| **DBG-010** | Info | Local Tooling | [`package.json`](../package.json), [`.mise.toml`](../.mise.toml), [`.oxfmtrc.json`](../.oxfmtrc.json) | เครื่องนี้มี `node_modules/` จาก `npm` (ไฟล์ `package-lock.json` ถูก ignore ไว้ใน `.gitignore`/`.antigravityignore`) จึงรัน `npm run build`, `.\node_modules\.bin\tsc --noEmit` และ `.\node_modules\.bin\oxfmt` ได้โดยตรง แต่ `pnpm` และ `mise` ยังไม่ได้ติดตั้งใน `PATH` |
| **DBG-019** | Info | Storage & Browser API | [`storage.ts`](../src/utils/storage.ts), [`auth.ts`](../src/utils/auth.ts), [`database/schema.sql`](../database/schema.sql), [`HomeView.tsx`](../src/features/assistant/HomeView.tsx) | 1) ระบบ Auth และข้อมูลบันทึกถาวรใน **`localStorage`** ฝั่งเบราว์เซอร์ (ยังไม่เชื่อม Backend Server — ออกแบบ SQL 8 ตารางไว้ใน `database/schema.sql` ให้ผู้ใช้รันเองตาม **Rule 8** และ Production จริงต้องตรวจ Hash ด้วย `bcrypt`/`Argon2` ฝั่ง Backend)<br>2) ปุ่มไมโครโฟนใช้ Web Speech API (`SpeechRecognition`) ซึ่งเบราว์เซอร์บางตัว (เช่น Firefox หรือบริบทที่ไม่มีสิทธิ์ไมค์) จะแสดงข้อความแนะนำให้พิมพ์แทน |

---

## 2. แผนที่ไฟล์สำหรับ AI Agent ไล่ Debug (Module Debug Map)

เมื่อได้รับแจ้งปัญหา ให้เริ่มตรวจจากโมดูลที่รับผิดชอบโดยตรงก่อนเสมอ:

| อาการ / ขอบเขตปัญหา | ไฟล์หลักที่ต้องตรวจสอบ | จุดที่มักเกิด Bug / Edge Case |
| :--- | :--- | :--- |
| **หน้า Bunny Login / Auth / Logout / CSS รั่ว** | [`BunnyLoginView.tsx`](../src/features/auth/BunnyLoginView.tsx), [`BunnyMascot.tsx`](../src/features/auth/BunnyMascot.tsx), [`bunnyLogin.css`](../src/features/auth/bunnyLogin.css), [`auth.ts`](../src/utils/auth.ts) | ตรวจการครอบ CSS ใต้ `.bunny-login-screen`, `mousemove` และ `wrong-entry` timer cleanup, `authenticateAccount()`, `registerLocalAccount()`, และ `isAuthAccount`/`isNullableAuthSession` |
| **ภาษาไม่เปลี่ยน / คำแปลขาด / วันที่ไม่เป็นภาษาไทย** | [`LanguageContext.tsx`](../src/i18n/LanguageContext.tsx), [`translations.ts`](../src/i18n/translations.ts), [`date.ts`](../src/utils/date.ts) | ตรวจว่าคีย์ใน `TRANSLATIONS.en` และ `TRANSLATIONS.th` ตรงกัน, ส่ง `locale` (`th-TH`/`en-US`) ให้ `formatISODate()` และ `formatCalendarHeading()`, และ `useLanguage()` อยู่ใต้ `LanguageProvider` |
| **ข้อมูลไม่จำหลัง Refresh / ข้อมูลเสียใน Storage** | [`storage.ts`](../src/utils/storage.ts), [`src/App.tsx`](../src/App.tsx) | ตรวจ Runtime Type Guards (`isEventItem`, `isNote`, `isTodo`, `isTransaction`, `isMessage`, `isUserProfile`) และ `STORAGE_KEYS` (`lifemate.v1.*`) |
| **คำสั่งแชต Lumi แปลผิดประเภท / ไทย-อังกฤษเพี้ยน** | [`aiParser.ts`](../src/utils/aiParser.ts) | ตรวจลำดับ `tryParseExpense` → `tryParseTodo` → `parseEvent`, Word Boundary (`\b`), คำสั่งไทย (`จ่าย`, `ซื้อ`, `บาท`, `เพิ่ม`, `พรุ่งนี้`, `วันนี้`, `โมง`, `บ่าย`), `resolveNextDateForDay()` และ `extractEventTime()` |
| **สั่งงานเสียง / เมนูตัวเลือกแชต / ลบจากแชต** | [`HomeView.tsx`](../src/features/assistant/HomeView.tsx), [`src/App.tsx`](../src/App.tsx) | ตรวจ `SpeechRecognition` cleanup (`abort()` ใน `useEffect`), `moreMenuRef` listener cleanup, และ `removeCreatedByAI()` / `message.reverted` |
| **Undo หลังลบไม่คืนค่า / Toast ไม่ปิด** | [`UndoToast.tsx`](../src/components/ui/UndoToast.tsx), [`src/App.tsx`](../src/App.tsx) | ตรวจ `setTimeout` cleanup ใน `UndoToast`, การเช็ก duplicate ID (`!all.some(...)`) ก่อนคืนค่า, และ `toastId` |
| **แจ้งเตือน Header / โปรไฟล์ / Export / Reset** | [`Header.tsx`](../src/components/layout/Header.tsx), [`ProfileModal.tsx`](../src/components/layout/ProfileModal.tsx), [`Sidebar.tsx`](../src/components/layout/Sidebar.tsx) | ตรวจ `popoverRef` click-outside/Escape cleanup, `DISMISSED_NOTIFICATIONS`, `URL.revokeObjectURL()` ใน `handleExportData()`, และ `clearLifemateDataStorage()` |
| **Modal ปิดไม่ได้ / Focus หลุด / ปุ่มกดคีย์บอร์ดไม่ทำงาน** | [`Modal.tsx`](../src/components/ui/Modal.tsx) | ตรวจ `onCloseRef`, `Escape` listener cleanup, `Tab` Focus Trap (`FOCUSABLE_SELECTOR`), `aria-labelledby`, และการคืนโฟกัสผ่าน `previousFocus?.isConnected` |
| **ปฏิทิน: วันหาย, Timeline นอกช่วง, ฟอร์ม/ลบกิจกรรม** | [`CalendarView.tsx`](../src/features/calendar/CalendarView.tsx), [`calendarUtils.ts`](../src/features/calendar/calendarUtils.ts), [`EventModal.tsx`](../src/features/calendar/EventModal.tsx) | ตรวจ `buildMonthDays()` (42 ช่อง), `buildDayTimelineHours()`, `countEventsByMonth()`, `deleteEvent()` และห้ามซ้อน `<button>` ใน `<button>` |
| **โน้ตและ To-do: นับคำ, แท็บ, ค้นหา, ลบโน้ต/เสร็จแล้ว** | [`NotesView.tsx`](../src/features/notes/NotesView.tsx), [`NoteModal.tsx`](../src/features/notes/NoteModal.tsx) | ตรวจ `countWords()`, `.notes-layout--single`, `deleteNote()`, `deleteTodo()`, `clearCompletedTodos()` |
| **การเงิน: ยอดรวม, Donut, แถบหมวดหมู่, แก้ไข/ลบรายการ** | [`ExpensesView.tsx`](../src/features/expenses/ExpensesView.tsx), [`expenseUtils.ts`](../src/features/expenses/expenseUtils.ts), [`TransactionModal.tsx`](../src/features/expenses/TransactionModal.tsx) | ตรวจ `summarizeTransactions()`, `buildDonutBackground()`, `editingId`, `Number.isFinite(draft.amount)`, ค่า `income === 0`, และการคำนวณ `barWidthPercent` |
| **Layout / Responsive / CSS / Sidebar Drawer** | [`src/index.css`](../src/index.css), [`Header.tsx`](../src/components/layout/Header.tsx), [`Sidebar.tsx`](../src/components/layout/Sidebar.tsx) | ตรวจ `@layer base`, Breakpoint `max-width: 1023px` (ต้องตรงกับ `lg:hidden`), และ `visibility: hidden` ของ `.sidebar` เมื่อปิดบนมือถือ |
| **ID ชนกัน / Build / Vite / Metadata** | [`id.ts`](../src/utils/id.ts), [`vite.config.ts`](../vite.config.ts), [`.figma/make/site.json`](../.figma/make/site.json) | ห้ามใช้ `Date.now()` ตรงๆ ใน UI ให้ใช้ `createUniqueId()` และตรวจ `import.meta.dirname` / `with { type: 'json' }` |

---

## 3. คำสั่งตรวจสอบมาตรฐาน (Debug & Verification Commands)

รันคำสั่งต่อไปนี้จาก Root ของโปรเจกต์ตามลำดับ (ไม่ต้องรัน `vite dev` เอง เพราะ Dev Server รันอยู่แล้วบนพอร์ต `8443`):

1. **TypeScript Type Check (Strict + Unused Check):**
   ```powershell
   .\node_modules\.bin\tsc --noEmit --noUnusedLocals --noUnusedParameters
   ```
2. **Production Build Check:**
   ```powershell
   npm run build
   ```
3. **Formatter Check (ตาม [`.oxfmtrc.json`](../.oxfmtrc.json)):**
   ```powershell
   .\node_modules\.bin\oxfmt --check src
   ```
   *(หากต้องการจัดรูปแบบอัตโนมัติให้รัน `.\node_modules\.bin\oxfmt src`)*
4. **Static Code Scan (De Morgan / `any` / `Date.now`):**
   ```powershell
   Select-String -Path (Get-ChildItem -Path src -Recurse -File).FullName -Pattern '!\s*\(|:\s*any\b|\bas\s+any\b|Date\.now'
   ```
   *(ผลลัพธ์ที่ถูกต้องควรพบ `Date.now()` เฉพาะใน `src\utils\id.ts` เท่านั้น)*

---

## 4. Pre-Completion Debug Checklist (สำหรับ AI Agent ก่อนจบงาน)

- [ ] ไม่มี Type Error หรือ Unused Symbols จาก `.\node_modules\.bin\tsc --noEmit --noUnusedLocals --noUnusedParameters`
- [ ] `npm run build` ผ่านโดยไม่มี Error หรือ Warning
- [ ] `.\node_modules\.bin\oxfmt --check src` ผ่านทุกไฟล์
- [ ] ทุก `addEventListener`, `setTimeout`, `setInterval`, `SpeechRecognition` มี Cleanup ใน `useEffect` เสมอ
- [ ] ไม่มีเงื่อนไข `!(A && B)` หรือ `!(A || B)` ([DeMorgansLaws.md](../MarkDown/DeMorgansLaws.md)) และไม่ใช้ `any`
- [ ] ไม่ได้ลบ/เปลี่ยนพฤติกรรมเดิมโดยไม่ได้รับอนุญาต (**Rule 8**), ไม่ได้ยุ่งกับ DB (**Rule 10**), และไม่ได้รัน `git commit` / `git push` (**Rule 11**)
- [ ] อัปเดต [`docs/log.md`](./log.md) และ [`docs/aboutproject.md`](./aboutproject.md) (เมื่อโครงสร้างเปลี่ยน) แล้ว

---

## 5. ประวัติประเด็นที่แก้ไขเสร็จแล้ว (Resolved Issues History)

> เก็บไว้เพื่ออ้างอิงไม่ให้ AI Agent ตรวจสอบซ้ำกับบั๊กหรือข้อจำกัดที่ปิดงานไปเรียบร้อยแล้ว

| รหัส | สรุปปัญหา / ข้อจำกัดที่แก้ไขแล้ว | ไฟล์หลักที่แก้ | รอบที่ปิด |
| :--- | :--- | :--- | :---: |
| **DBG-001–007** | Unique ID (`createUniqueId`), Dynamic Donut, Live Metrics, `site.json` metadata, `Modal` a11y, Touch delete visibility, Date/Year/Word edge cases | `id.ts`, `expenseUtils.ts`, `Modal.tsx`, Views, `site.json` | 2026-11-28 / 12-03 |
| **DBG-008** | ปุ่ม Mock (`Notifications`, `Profile`, `More options`, `Voice input`) เปลี่ยนเป็นฟีเจอร์จริงทั้งหมดแล้ว | [`Header.tsx`](../src/components/layout/Header.tsx), [`ProfileModal.tsx`](../src/components/layout/ProfileModal.tsx), [`HomeView.tsx`](../src/features/assistant/HomeView.tsx) | 2026-12-03 (Step 4) |
| **DBG-009** | State เดิมหายเมื่อ Refresh เปลี่ยนมาเชื่อม `localStorage` พร้อม Type Guards และ Export/Reset | [`storage.ts`](../src/utils/storage.ts), [`src/App.tsx`](../src/App.tsx) | 2026-12-03 (Step 1, 4) |
| **DBG-011–015** | Mobile Calendar grid, Sidebar `1023px` breakpoint, `aiParser` time/day/word boundaries, State persistence across views, Vite 8 warnings, Heading & ARIA | `src/index.css`, `aiParser.ts`, `date.ts`, `vite.config.ts`, `main.tsx`, Views | 2026-12-03 |
| **DBG-016–018** | `aiParser` `\blist\b` word boundary, `upNextEvents` past filter, แถบหมวดหมู่ `< $1`, Modal delete `aria-label`, ป้องกัน Tab เข้า Sidebar มือถือที่ปิดอยู่ | `aiParser.ts`, `HomeView.tsx`, `ExpensesView.tsx`, `EventModal.tsx`, `NoteModal.tsx`, `src/index.css` | 2026-12-03 (Step 2.1–2.2) |
