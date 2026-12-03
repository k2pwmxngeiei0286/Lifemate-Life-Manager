# About Project: Lifemate Life Manager

เอกสารนี้สรุปภาพรวมของโปรเจกต์ **Lifemate Life Manager** เพื่อให้ AI Agent และนักพัฒนาใหม่เข้าใจบริบท โครงสร้างไฟล์ ฟังก์ชันการทำงาน และกฎระเบียบในการพัฒนาได้อย่างถูกต้องตรงกัน

---

## 1. ภาพรวมโปรเจกต์ (Project Overview)

- **ชื่อโปรเจกต์:** Lifemate — Personal Life Manager (`package.json` ชื่อแพ็กเกจ `figma-make-app`, เวอร์ชัน `1.0.0`)
- **เป้าหมายของแอป:** เว็บแอปพลิเคชันสำหรับจัดการชีวิตประจำวันแบบรวมศูนย์ (All-in-One Personal Life Manager) ที่รองรับ **2 ภาษา (ไทย / อังกฤษ)** พร้อมผู้ช่วย AI ชื่อ **"Lumi"** ที่เข้าใจคำสั่งภาษาธรรมชาติและคำสั่งเสียงทั้งไทย-อังกฤษ เพื่อบันทึกลงปฏิทิน รายการสิ่งที่ต้องทำ หรือรายรับ-รายจ่ายได้ทันที
- **สภาพแวดล้อมการรัน (Runtime):** React 19 + TypeScript 5.7 + Vite 8 + Tailwind CSS v4 (รันในสภาพแวดล้อม Figma Make บนพอร์ต `8443`)
- **สถานะการจัดเก็บข้อมูลปัจจุบัน:** ข้อมูลทั้งหมด (`accounts`, `session`, `profile`, `messages`, `events`, `notes`, `todos`, `transactions`, `language`, `dismissedNotifications`) ถูกบันทึกถาวรฝั่งเบราว์เซอร์ด้วย **`localStorage`** (ผ่าน Runtime Validation ใน [`storage.ts`](../src/utils/storage.ts)) พร้อมปุ่ม Export JSON Backup และ Reset Demo Data โดยเตรียมโครงสร้างฐานข้อมูล SQL ไว้ที่ [`database/schema.sql`](../database/schema.sql) ให้ผู้ใช้รันเองเมื่อเชื่อมต่อ Backend/Database (Rule 8)

---

## 2. ฟีเจอร์หลักของแอปพลิเคชัน (Core Features)

คอมโพเนนต์หลัก [`src/App.tsx`](../src/App.tsx) ทำหน้าที่ดูแล Authentication Session, State กลาง, `localStorage` Persistence, การแจ้งเตือน, `ProfileModal`, `UndoToast` และการสลับ 4 มุมมอง (`View`) ร่วมกับ [`LanguageContext`](../src/i18n/LanguageContext.tsx):

1. **Authentication (`auth` / [`BunnyLoginView`](../src/features/auth/BunnyLoginView.tsx) + [`BunnyMascot`](../src/features/auth/BunnyMascot.tsx)):**
   - แสดงหน้าจอ **Bunny Login (Lifemate Theme)** เมื่อยังไม่มี Session (ใช้ React Hooks + Scoped CSS ใน [`bunnyLogin.css`](../src/features/auth/bunnyLogin.css) ที่อิงโทเคนสี/ฟอนต์ของโปรเจกต์หลักโดยไม่ใช้ jQuery): มาสคอตกระต่ายขยับลูกตาตามเมาส์, ยกการ์ดขึ้นเมื่อโฟกัส Password (`.up`), สั่นและแสดง Bubble แจ้งเตือนเมื่อกรอกผิด
   - รองรับเข้าสู่ระบบด้วยบัญชีทดลอง (`avery` / `lifemate`), สมัครสมาชิกบัญชีใหม่ (`registerLocalAccount`), สลับภาษา EN/ไทย บนหน้า Login และปุ่ม **ออกจากระบบ (Sign out)** ใน `Sidebar` และ `ProfileModal`
2. **Global Shell (`Header` + `Sidebar` + `ProfileModal` + `UndoToast`):**
   - **ปุ่มสลับภาษา (`EN / ไทย`)** ใน [`Header.tsx`](../src/components/layout/Header.tsx) เปลี่ยนภาษาได้ทันทีทุกหน้า พร้อมอัปเดต `<html lang>`, `<title>` และรูปแบบวันที่ (`en-US` / `th-TH`)
   - **Notifications Popover** ใน [`Header.tsx`](../src/components/layout/Header.tsx) แสดงแจ้งเตือนจริงจากนัดหมายวันนี้, รายการ To-do ค้างทำ, และแจ้งเตือนงบประมาณ กดสลับไปหน้านั้นๆ หรือล้างแจ้งเตือนได้
   - **Profile & Preferences Modal** ([`ProfileModal.tsx`](../src/components/layout/ProfileModal.tsx)) แก้ไขชื่อผู้ใช้ (เปลี่ยนคำทักทายตามช่วงเวลาจริงใน Header), เปลี่ยนภาษา, ส่งออกข้อมูล `.json` และรีเซ็ตข้อมูลเริ่มต้น
   - **Undo Toast** ([`UndoToast.tsx`](../src/components/ui/UndoToast.tsx)) แสดงแถบเลิกทำ 5 วินาทีหลังลบข้อมูลทุกประเภท
3. **Assistant (`home` / [`HomeView`](../src/features/assistant/HomeView.tsx) + [`AssistantAside`](../src/features/assistant/AssistantAside.tsx)):**
   - ห้องแชตกับผู้ช่วย **Lumi** รองรับ Quick Prompts 2 ภาษา, คำสั่งเสียงจริงผ่าน **Web Speech API** (`th-TH` / `en-US`), และเมนูเพิ่มเติม (ดูตัวอย่างคำสั่ง / ล้างประวัติแชต)
   - ใช้ `parseAssistantCommand` ([`aiParser.ts`](../src/utils/aiParser.ts)) แยกคำสั่งภาษาไทยและอังกฤษเข้าสู่ **Expenses**, **Notes & To-do**, หรือ **Calendar**
   - มีปุ่ม **Undo / ลบรายการที่ Lumi เพิ่มให้** บนข้อความตอบกลับ และปุ่มลบข้อความแชตแต่ละข้อความ
   - แถบด้านขวา (`AssistantAside`) แสดงการ์ดสรุป: **Today's rhythm**, **Up next**, และ **Little wins**
3. **Calendar (`calendar` / [`CalendarView`](../src/features/calendar/CalendarView.tsx) + [`EventModal`](../src/features/calendar/EventModal.tsx) + [`calendarUtils`](../src/features/calendar/calendarUtils.ts)):**
   - รองรับ 3 โหมดมุมมอง: `day` (ไทม์ไลน์รายชั่วโมงรวมกิจกรรมนอกเวลา), `month` (ตาราง 42 ช่อง), และ `year` (สรุปรายเดือน 12 เดือน)
   - รองรับการเพิ่ม แก้ไข และลบกิจกรรม (`EventItem`) ทั้งจากปุ่มลบด่วนในแถบข้างและภายใน `EventModal` พร้อม Undo
4. **Notes & To-do (`notes` / [`NotesView`](../src/features/notes/NotesView.tsx) + [`NoteModal`](../src/features/notes/NoteModal.tsx)):**
   - แบ่งแท็บ `all`, `journal` (โน้ต), `tasks` (สิ่งที่ต้องทำ) พร้อมค้นหาโน้ตแบบ Real-time
   - สร้าง/แก้ไขการ์ดโน้ต 4 สี และลบได้ทันทีจากปุ่มบนหัวการ์ดหรือใน `NoteModal`
   - จัดการรายการ **"My intentions"** (`Todo`): เพิ่มรายการใหม่, ติ๊กเสร็จสิ้น, ลบทีละรายการ, และปุ่ม **Clear completed** ล้างรายการที่ทำเสร็จแล้วทั้งหมดพร้อม Undo
5. **Expenses (`expenses` / [`ExpensesView`](../src/features/expenses/ExpensesView.tsx) + [`TransactionModal`](../src/features/expenses/TransactionModal.tsx) + [`expenseUtils`](../src/features/expenses/expenseUtils.ts)):**
   - แสดงการ์ดสรุปยอด **Available balance**, **Income**, และ **Expenses**
   - กรองประวัติรายการ (`all`, `income`, `expense`), เพิ่ม/คลิกแก้ไข/ลบรายการผ่าน `TransactionModal` หรือปุ่มลบบนแถวรายการ พร้อม Undo
   - แสดงกราฟ Donut (`buildDonutBackground`) และแถบสัดส่วนหมวดหมู่ค่าใช้จ่าย (**By category**)

---

## 3. โครงสร้างโฟลเดอร์และไฟล์สำคัญ (Current Directory Structure)

```text
Lifemate Life Manager/
├── .antigravityignore          # ไฟล์กำหนดขอบเขตที่ AI Agent ไม่ต้องอ่าน (รวม lockfiles, assets, .git/, IDE)
├── .gitignore                 # ไฟล์กำหนดรายการที่ไม่ต้อง commit เข้า Git (รวม OS/IDE, coverage, package-lock.json)
├── .gitattributes             # การตั้งค่า Line Endings และคุณสมบัติไฟล์ของ Git
├── .mise.toml                 # กำหนดเวอร์ชัน Node.js (22) และ pnpm (10.34.3)
├── .oxfmtrc.json              # การตั้งค่า Formatter (oxfmt) ให้ตรงสไตล์โค้ดของโปรเจกต์
├── .figma/                    # ไฟล์ระบบของ Figma Make (ห้ามลบหรือย้าย)
│   ├── README.md
│   └── make/
│       ├── site.json          # Metadata ของแอป (title, language, description, robots, a11y)
│       └── dev.json           # รายการไฟล์ที่ trigger install/restart
├── AGENTS.md                  # คำแนะนำหลักสำหรับ AI Agent ใน Figma Make
├── CLAUDE.md                  # อ้างอิงไปยัง @AGENTS.md
├── index.html                 # HTML Shell หลัก (มี <!-- figma:... --> slots)
├── package.json               # Dependencies และ Scripts (dev, build, preview, format)
├── pnpm-lock.yaml             # Lockfile หลักของโปรเจกต์ (ตาม .mise.toml)
├── package-lock.json          # Lockfile ที่เกิดจาก npm บนเครื่อง (ถูก ignore ไว้ใน .gitignore)
├── tsconfig.json              # การตั้งค่า TypeScript (strict: true, alias @/* -> ./src/*)
├── vite.config.ts             # การตั้งค่า Vite + React + Tailwind v4 + Figma Plugins
├── public/                    # ไฟล์ Static (favicon.png, .gitattributes)
├── database/                  # สคริปต์ฐานข้อมูลสำหรับผู้ใช้รันเอง (Rule 8)
│   └── schema.sql             # โครงสร้าง 8 ตาราง PostgreSQL / ANSI SQL
├── docs/                      # เอกสารบริหารจัดการโปรเจกต์
│   ├── aboutproject.md        # (ไฟล์นี้) ภาพรวมและโครงสร้างปัจจุบันสำหรับ AI และทีม
│   ├── TechStack.md           # รายการเทคโนโลยี Active / Reference และมาตรฐานที่ใช้อ้างอิง
│   ├── log.md                 # ประวัติการทำงานที่กระชับ (เคลียร์รายละเอียดเก่าแล้ว)
│   └── Debug.md               # คู่มือสำหรับ AI Agents ใช้อ่าน Debug และรายการ Known Issues
├── MarkDown/                  # คลังคู่มือ Best Practices (16 ไฟล์)
│   ├── README.md              # สารบัญคู่มือ 13 หมวดหมู่ 130 หัวข้อ
│   ├── REFACTORCODE.md        # กฎเหล็ก 15 ข้อในการ Refactor โค้ด
│   ├── DeMorgansLaws.md       # กฎ De Morgan และ Early Return Pattern
│   └── *CodingGuide.md        # คู่มือแต่ละภาษาและเฟรมเวิร์ก
└── src/
    ├── main.tsx               # React Entry Point (#root) พร้อม Root Guard และ LanguageProvider
    ├── App.tsx                # คอมโพเนนต์รากดูแล State, localStorage Sync, Notifications, UndoToast และ Views
    ├── index.css              # Tailwind CSS v4 (@theme tokens, @layer base, @layer components, @layer utilities)
    ├── vite-env.d.ts          # Vite TypeScript declarations
    ├── i18n/
    │   ├── LanguageContext.tsx # Provider & Hook สำหรับสลับภาษา TH / EN และซิงก์ <html lang>
    │   └── translations.ts    # คลังคำแปล EN / TH แบบ Type-safe และ Helpers แปลหมวดหมู่/วันที่
    ├── types/
    │   └── life.ts            # Types และ Interfaces หลัก (Language, UserProfile, View, Entities, Message)
    ├── constants/
    │   └── initialData.ts     # ค่าคงที่ส่วนกลาง (NAV_ITEMS, VIEW_TITLES, หมวดหมู่, Quick Prompts) และ Seed Data
    ├── utils/
    │   ├── aiParser.ts        # วิเคราะห์คำสั่งภาษาไทยและอังกฤษของ Lumi
    │   ├── auth.ts            # ระบบตรวจสอบการ Login / Register และ Hash ฝั่ง Client
    │   ├── currency.ts        # จัดรูปแบบเงิน USD (formatMoney)
    │   ├── date.ts            # จัดการวันที่ (toISO, dateAt, parseISODate, formatISODate รองรับ locale)
    │   ├── id.ts              # สร้าง ID แบบไม่ซ้ำกัน (createUniqueId)
    │   ├── storage.ts         # อ่าน/เขียน localStorage พร้อม Runtime Type Guards ตรวจสอบความถูกต้อง
    │   └── text.ts            # จัดการข้อความ (capitalizeFirst)
    ├── components/
    │   ├── ui/                # คอมโพเนนต์พื้นฐาน (Field, Icon, Modal, SummaryCard, UndoToast)
    │   └── layout/            # โครงสร้างหลักของหน้า (Header, Sidebar, ProfileModal)
    └── features/
        ├── auth/              # BunnyLoginView.tsx, BunnyMascot.tsx, bunnyLogin.css
        ├── assistant/         # HomeView.tsx, AssistantAside.tsx
        ├── calendar/          # CalendarView.tsx, EventModal.tsx, calendarUtils.ts
        ├── notes/             # NotesView.tsx, NoteModal.tsx
        └── expenses/          # ExpensesView.tsx, TransactionModal.tsx, expenseUtils.ts
```

> **หมายเหตุสำคัญ:** ห้ามลบหรือย้ายตำแหน่งไฟล์ที่ Figma Make และ Vite ผูกไว้ ได้แก่ `index.html`, `vite.config.ts`, `src/main.tsx`, `src/index.css`, `src/App.tsx`, `.figma/`, `AGENTS.md`, `CLAUDE.md`

---

## 4. กฎระเบียบในการพัฒนาโปรเจกต์ (Mandatory Engineering Rules)

AI Agent และผู้พัฒนาทุกคนต้องปฏิบัติตามกฎหลักและแนวทางจาก `MarkDown/` อย่างเคร่งครัด:

1. **อ่านคู่มือ `.md` ทั้งหมดก่อน:** ศึกษาบริบทจาก `AGENTS.md`, `docs/*` และ `MarkDown/*` ก่อนเริ่มทำงาน
2. **ตรวจสอบ `.antigravityignore`:** ข้ามไฟล์หรือโฟลเดอร์ที่ไม่จำเป็นตามที่กำหนดไว้
3. **วิเคราะห์ Requirement ก่อนเสมอ:** ทำความเข้าใจขอบเขตงานและผลกระทบก่อนลงมือเขียนโค้ด
4. **แจ้งรายการไฟล์ล่วงหน้า:** วางแผนและบอกรายชื่อไฟล์ที่จะสร้างหรือแก้ไขให้ผู้ใช้ทราบก่อนทุกครั้ง
5. **แบ่งงานเป็น Step เล็กๆ:** ทำงานทีละขั้นตอนเพื่อให้ง่ายต่อการตรวจสอบและย้อนกลับ
6. **เขียนโค้ดแบบ Beginner-friendly:** โครงสร้างเรียบง่าย แยกหน้าที่ชัดเจน คอมเมนต์อธิบายจุดสำคัญ (why) ให้เข้าใจง่าย
7. **คำนึงถึง Security, Maintainability และ Best Practices:** ใช้ Strict TypeScript, ตรวจสอบขอบเขตข้อมูล, ระวัง XSS/Memory Leaks, ใช้ De Morgan's Laws และ Early Return ([DeMorgansLaws.md](../MarkDown/DeMorgansLaws.md), [REFACTORCODE.md](../MarkDown/REFACTORCODE.md))
8. **ห้ามลบหรือแก้ไขโค้ดเดิมโดยไม่จำเป็น:** คงพฤติกรรมเดิมและคอมเมนต์ที่ไม่เกี่ยวข้องไว้ครบถ้วน
9. **สรุปการเปลี่ยนแปลงทุกครั้ง:** แจ้งรายการไฟล์และสรุปผลหลังแก้ไขเสร็จสิ้น
10. **ห้ามแก้ไขหรือสร้าง Database ด้วยตนเอง:** หากมีการเชื่อมต่อ Database ในอนาคต ห้ามรันคำสั่งสร้าง Table หรือ Insert ข้อมูลเอง ต้องเตรียมโค้ด SQL/Migration ให้ผู้ใช้เป็นคนดำเนินการเท่านั้น
11. **ห้าม Git Commit หรือ Push ด้วยตนเอง:** ห้ามรัน `git commit` หรือ `git push` โดยเด็ดขาด ให้ผู้ใช้เป็นผู้ตรวจสอบและจัดการ Git เองเสมอ

---

## 5. คำสั่งตรวจสอบมาตรฐาน (Verification Commands)

- **ตรวจสอบ TypeScript (Strict + Unused Check):** `.\node_modules\.bin\tsc --noEmit --noUnusedLocals --noUnusedParameters`
- **ทดสอบ Build โปรเจกต์:** `npm run build`
- **ตรวจสอบ/จัดรูปแบบโค้ด:** `.\node_modules\.bin\oxfmt --check src` (หรือจัดรูปแบบด้วย `.\node_modules\.bin\oxfmt src`)
