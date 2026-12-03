# Tech Stack & Engineering Standards

เอกสารนี้รวบรวมเทคโนโลยีทั้งหมดของโปรเจกต์ **Lifemate Life Manager** โดยแบ่งเป็น **Active Stack (ใช้งานจริงในโค้ดปัจจุบัน)** และ **Reference / Extended Stack (มาตรฐานคู่มือทีมสำหรับรองรับการขยายระบบในอนาคต)** เพื่อให้ AI Agent เลือกใช้เทคโนโลยีได้อย่างถูกต้องและไม่เขียนโค้ดข้ามเฟรมเวิร์กโดยไม่ได้ตั้งใจ

---

## 1. ตารางสรุปเทคโนโลยีทั้งหมด (Quick Reference)

| เทคโนโลยี | สถานะในโค้ดปัจจุบัน | เวอร์ชัน / บทบาทในโปรเจกต์ | คู่มืออ้างอิง |
| :--- | :---: | :--- | :--- |
| **HTML (HTML5)** | **Active** | โครงสร้างหลักใน `index.html` + Figma Make slots | [HtmlCodingGuide.md](../MarkDown/HtmlCodingGuide.md) |
| **CSS (Modern CSS)** | **Active** | สไตล์พื้นฐานและ Component Layers ใน `src/index.css` | [CssCodingGuide.md](../MarkDown/CssCodingGuide.md) |
| **Tailwind CSS** | **Active** | Tailwind CSS v4 (`@tailwindcss/vite` `^4.0.0`) | [TailwindCSSCodingGuide.md](../MarkDown/TailwindCSSCodingGuide.md) |
| **JavaScript** | **Active** | ES Modules (`"type": "module"`), DOM & Runtime APIs | [JavaScriptCodingGuide.md](../MarkDown/JavaScriptCodingGuide.md) |
| **TypeScript** | **Active** | TypeScript `^5.7.0` (`strict: true`) | [TypeScriptCodingGuide.md](../MarkDown/TypeScriptCodingGuide.md) |
| **React** | **Active** | React `^19.0.0` & React DOM `^19.0.0` | [ReactCodingGuide.md](../MarkDown/ReactCodingGuide.md) |
| **Node.js** | **Active (Tooling)** / **Reference (Backend)** | Node.js `22` + `pnpm 10.34.3` สำหรับ Build/Dev Server | [Node.jsCodingGuide.md](../MarkDown/Node.jsCodingGuide.md) |
| **Git** | **Workflow Standard** | มี `.gitignore`/`.gitattributes` (ผู้ใช้คุม Commit/Push เอง) | [GitCodingGuide.md](../MarkDown/GitCodingGuide.md) |
| **Next.js** | **Reference / Planned** | มาตรฐานสำหรับขยายเป็น Full-Stack SSR App Router | [Next.jsCodingGuide.md](../MarkDown/Next.jsCodingGuide.md) |
| **Vue** | **Reference / Team Standard** | มาตรฐาน Vue 3 Composition API (ไม่ได้ใช้ในแอป React นี้) | [VueCodingGuide.md](../MarkDown/VueCodingGuide.md) |
| **SQL** | **Reference / Planned** | มาตรฐานฐานข้อมูลเชิงสัมพันธ์ (ห้าม AI รันสร้างตารางเอง) | [SQLCodingGuide.md](../MarkDown/SQLCodingGuide.md) |
| **PHP** | **Reference / Team Standard** | มาตรฐาน PHP 8+ Backend & Security | [PHPCodingGuide.md](../MarkDown/PHPCodingGuide.md) |

> **หมายเหตุเพิ่มเติม:** ในโฟลเดอร์ `MarkDown/` ยังมีคู่มือ [PythonCodingGuide.md](../MarkDown/PythonCodingGuide.md) รวมอยู่เป็นเอกสารมาตรฐานเพิ่มเติมของทีมด้วยเช่นกัน

---

## 2. Active Stack (เทคโนโลยีที่ใช้งานจริงในโปรเจกต์ปัจจุบัน)

### 2.1 Frontend Markup & Styling
- **HTML5 (`index.html`):**
  - ใช้เป็น Vite entry shell โดยมี `<div id="root">` และโหลด `/src/main.tsx`
  - มี Comment Slots ของ Figma Make (`<!-- figma:lang -->`, `<!-- figma:title -->`, `<!-- figma:head-start -->`, ฯลฯ) ซึ่งถูกแทนที่อัตโนมัติใน `vite.config.ts` จากไฟล์ `.figma/make/site.json`
  - **มาตรฐาน:** ใช้ Semantic Landmarks (`<header>`, `<main>`, `<aside>`, `<nav>`), ปุ่มใช้ `<button>`, และเชื่อม `<label>` / `aria-*` ให้ครบถ้วนตาม [HtmlCodingGuide.md](../MarkDown/HtmlCodingGuide.md)
- **CSS (`src/index.css`):**
  - ใช้ `@import 'tailwindcss';` ร่วมกับ `@theme`, `@layer base`, `@layer components` และ Media Queries (`prefers-reduced-motion`)
  - โหลดฟอนต์ Google Fonts: `DM Sans` และ `Fraunces`
  - **มาตรฐาน:** วาง Reset/Element defaults ไว้ใน `@layer base` เสมอเพื่อไม่ให้ทับ Tailwind utilities ตาม [AGENTS.md](../AGENTS.md) และ [CssCodingGuide.md](../MarkDown/CssCodingGuide.md)
- **Tailwind CSS v4 (`tailwindcss ^4.0.0`, `@tailwindcss/vite ^4.0.0`):**
  - ตั้งค่าแบบ CSS-first ผ่าน `@theme` ใน `src/index.css` (ไม่ใช้ `tailwind.config.js` หรือ PostCSS config แยก)
  - **มาตรฐาน:** ออกแบบแบบ Mobile-first, จัดกลุ่ม Utility classes ให้อ่านง่าย และหลีกเลี่ยงการใช้ `!` modifier โดยไม่จำเป็น ตาม [TailwindCSSCodingGuide.md](../MarkDown/TailwindCSSCodingGuide.md)

### 2.2 Core Languages & UI Framework
- **JavaScript (ES2020+ / ESM):**
  - โปรเจกต์ตั้ง `"type": "module"` ใน `package.json`
  - **มาตรฐาน:** ใช้ `===`, `??`, Guard Clauses (Early Return), รักษา Immutability (`map`, `filter`), ล้าง Event Listeners ป้องกัน Memory Leak และจัดการวันเวลาอย่างระมัดระวัง ตาม [JavaScriptCodingGuide.md](../MarkDown/JavaScriptCodingGuide.md)
- **TypeScript (`^5.7.0`):**
  - ตั้งค่าใน `tsconfig.json`: `"target": "ES2020"`, `"moduleResolution": "bundler"`, `"strict": true`, `"noFallthroughCasesInSwitch": true`, Path alias `"@/*": ["./src/*"]`
  - **มาตรฐาน:** หลีกเลี่ยง `any`, ใช้ `import type` สำหรับ Type-only imports, ใช้ Narrowing และ Discriminated Unions ตาม [TypeScriptCodingGuide.md](../MarkDown/TypeScriptCodingGuide.md)
- **React (`^19.0.0` & `react-dom ^19.0.0`):**
  - แอปพลิเคชัน Single-Page Application (SPA) ใช้ React Hooks (`useState`, `useMemo`, `useRef`) และ Controlled Form Inputs
  - **มาตรฐาน:** แยก Presentational Components ด้วย Explicit Props, ใช้ Stable IDs เป็น `key`, คำนวณ Derived State โดยตรงแทน `useEffect` ซ้ำซ้อน ตาม [ReactCodingGuide.md](../MarkDown/ReactCodingGuide.md)

### 2.3 Build Tooling & Runtime Environment
- **Node.js (`22` ใน `.mise.toml` / ทดสอบจริงบน `v24.21.0`) & Package Manager:**
  - กำหนดเวอร์ชันเป้าหมายใน `.mise.toml` (`node = "22"`, `pnpm = "10.34.3"`) และติดตั้ง `@types/node ^22.0.0` โดยใช้ `pnpm-lock.yaml` เป็น Lockfile หลักของโปรเจกต์
  - ปัจจุบันในเครื่องมี `node_modules/` ติดตั้งผ่าน `npm` (ไฟล์ `package-lock.json` ถูกระบุใน `.antigravityignore` และ `.gitignore` เพื่อกันการ Commit ซ้ำซ้อน) และสามารถรัน `npm run build`, `.\node_modules\.bin\tsc --noEmit --noUnusedLocals --noUnusedParameters` และ `.\node_modules\.bin\oxfmt --check src` ได้โดยตรง (ส่วน `pnpm` และ `mise` ยังไม่ได้ติดตั้งใน PATH)
  - **Vite (`^8.1.7` / รันจริง `8.4.0`) + `@vitejs/plugin-react` (`^6.0.0`):** รัน Dev Server ที่พอร์ต `8443` พร้อม HMR และตั้งค่าใน [`vite.config.ts`](../vite.config.ts) ให้รองรับ `configLoader: 'native'` (`import.meta.dirname` และ `with { type: 'json' }`)
  - **Formatter (`oxfmt ^0.76.0`):** ตั้งค่าใน [`.oxfmtrc.json`](../.oxfmtrc.json) (`semi: false`, `singleQuote: true`, `printWidth: 100`) และเรียกใช้ผ่าน `npm run format` หรือ `.\node_modules\.bin\oxfmt --check src`

### 2.4 Version Control Workflow
- **Git:**
  - ปัจจุบันโฟลเดอร์โปรเจกต์ยังไม่ได้สั่ง `git init` แต่มีไฟล์ `.gitignore` และ `.gitattributes` เตรียมไว้แล้ว
  - **กฎข้อบังคับ (Rule 11):** AI Agent **ห้าม** รันคำสั่ง `git commit` หรือ `git push` โดยเด็ดขาด ผู้ใช้จะเป็นผู้ตรวจสอบและจัดการ Git ด้วยตนเอง ตามแนวทางใน [GitCodingGuide.md](../MarkDown/GitCodingGuide.md)

---

## 3. Reference / Extended Stack (มาตรฐานรองรับการขยายระบบในอนาคต)

> **ข้อควรระวังสำหรับ AI Agent:** เทคโนโลยีในหมวดนี้ **ยังไม่ได้ติดตั้งใน `package.json` ปัจจุบัน** ห้ามนำโค้ดของ Next.js, Vue, PHP หรือ Database Driver มาแทรกในแอป React + Vite โดยไม่ได้รับคำสั่งจากผู้ใช้

- **Next.js ([Next.jsCodingGuide.md](../MarkDown/Next.jsCodingGuide.md)):**
  - แนวทางสำหรับโปรเจกต์ที่ต้องการ SSR / SEO / API Route Handlers ด้วย App Router, Server vs Client Component Islands และ `Promise.all` Server Fetching
- **Vue 3 ([VueCodingGuide.md](../MarkDown/VueCodingGuide.md)):**
  - แนวทางสำหรับงานที่ใช้ Vue 3 `<script setup lang="ts">`, Composition API, `computed` vs `watch`, Pinia Store Actions และ Typed `provide`/`inject`
- **Node.js Backend ([Node.jsCodingGuide.md](../MarkDown/Node.jsCodingGuide.md)):**
  - แนวทางเมื่อต้องสร้าง Backend Service แยกสำหรับ Lifemate (เช่น แยก `createApp` ออกจาก `server.ts`, Non-blocking I/O, Validate `process.env` ตอน Startup, Graceful Shutdown, Structured JSON Logging, Path Safety)
- **SQL & Relational Database ([SQLCodingGuide.md](../MarkDown/SQLCodingGuide.md)):**
  - แนวทางออกแบบตารางและ Query (Primary/Foreign Keys, `CHECK` constraints, Explicit `SELECT`, `IS NULL`, SARGable predicates, Transactions, Parameterized queries, Keyset pagination)
  - **กฎข้อบังคับ (Rule 10):** ห้าม AI Agent สร้างตารางหรือเพิ่มข้อมูลเข้า Database เอง ต้องส่งโค้ด SQL ให้ผู้ใช้เป็นผู้นำเข้าเท่านั้น
- **PHP 8+ ([PHPCodingGuide.md](../MarkDown/PHPCodingGuide.md)):**
  - แนวทางสำหรับ API หรือ Web Backend ฝั่ง PHP (`declare(strict_types=1)`, `filter_input`, `htmlspecialchars` กัน XSS, PDO Prepared Statements กัน SQLi, `password_hash`, Secure Session Cookies, PSR-4)

---

## 4. กฎการเขียนโค้ดข้ามภาษาที่บังคับใช้ร่วมกัน

1. **De Morgan's Laws:** ห้ามเขียน `!(A && B)` หรือ `!(A || B)` ให้กระจาย `!` เข้าในวงเล็บเสมอ ([DeMorgansLaws.md](../MarkDown/DeMorgansLaws.md))
2. **Early Return (Guard Clauses):** ตรวจสอบกรณีผิดพลาดและสั่ง `return` ออกตั้งแต่ต้นฟังก์ชัน ลดการซ้อน `if-else`
3. **Zero-Waste & Safe Boundaries:** แยกค่าคงที่ แยก Types แยก Logic ออกจาก UI และล้าง Listeners/Timers เสมอ ([REFACTORCODE.md](../MarkDown/REFACTORCODE.md))
