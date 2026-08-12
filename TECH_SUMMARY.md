# 📊 สรุปข้อมูลทางเทคนิคของแอปพลิเคชัน / Application Technical Summary

---

## 🇹🇭 ภาษาไทย (Thai Version)

### 🛠️ เทคโนโลยีที่ใช้ในการพัฒนา (Tech Stack)
* **ภาษาหลักและเฟรมเวิร์ก (Frontend & Language)**:
  * **React 19** - พัฒนาส่วนติดต่อผู้ใช้งานหลัก (UI Component-based)
  * **TypeScript** - ควบคุมประเภทข้อมูลและการเขียนโปรแกรมอย่างเป็นระบบ ป้องกันความผิดพลาดของโค้ด
  * **Vite** - เครื่องมือช่วยสร้างและรันระบบเซิร์ฟเวอร์ทดสอบ (Build Tool & Dev Server) รวดเร็วเป็นพิเศษ
* **สไตล์และดีไซน์ (Styling & Design)**:
  * **TailwindCSS (v3)** - ระบบ Utilities CSS สำหรับจัดการการจัดวางและหน้าตาที่ตอบสนองทุกอุปกรณ์ (Fully Responsive Layout)
  * **Lucide React** - ชุดไอคอนแบบ SVG คุณภาพสูง
* **การบันทึกข้อมูล (Database)**:
  * **Firebase Firestore (Cloud Firestore)** - ฐานข้อมูลแบบ NoSQL บนคลาวด์จาก Google อัปเดตข้อมูลแบบ Real-time
  * **ระบบสำรอง (Fallback Mode)**: ในกรณีที่ไม่ได้ระบุการตั้งค่า Firebase โครงการจะสลับไปใช้งานระบบจำลองเก็บข้อมูลบนเว็บบราวเซอร์ผ่าน **Local Storage** ของผู้ใช้งานอัตโนมัติ

### 🏢 คุณสมบัติหลักของระบบ (Core Features)
1. **ภาพรวมโครงการ (Dashboard)**: แสดงสัดส่วนรายรับ ยอดค้างชำระ อัตราเข้าพัก และสรุปงบการเงิน
2. **ผังห้องพัก (Room Grid layout)**: แสดงห้องพักตามชั้น สามารถกรองสถานะ และบันทึกครุภัณฑ์ประจำห้อง
3. **ระบบคำนวณค่าน้ำ-ไฟอัตโนมัติ**: บันทึกมิเตอร์เพื่อนำมาคำนวณยอดเงินรวมในบิลอัตโนมัติ
4. **ใบแจ้งหนี้ & พร้อมเพย์ QR**: ออกใบแจ้งหนี้พร้อมสร้าง **PromptPay QR Code** ตามยอดเงินจริงทันที
5. **โหมดแคปภาพส่ง LINE (Screenshot Mode)**: จัดหน้าใบแจ้งหนี้/ใบเสร็จให้ขนาดกะทัดรัดพอดีมือถือ พร้อมปุ่มคลิกบันทึกเป็นรูปภาพ PNG ทันที
6. **ระบบแจ้งซ่อมบำรุง (Maintenance Board)**: ติดตามการแจ้งซ่อมรูปแบบ Kanban Board
7. **ระบบบัญชีผู้บริหาร (Accounting - CEO เท่านั้น)**: รายรับค้างจริง-จ่ายออก สรุปกำไร/ขาดทุน

---

## 🇺🇸 English Version

### 🛠️ Technical Stack
* **Frontend Framework & Language**:
  * **React 19** - Component-based library for building interactive user interfaces.
  * **TypeScript** - Ensures type safety, cleaner code structure, and prevents runtime bugs.
  * **Vite** - Modern frontend tooling offering extremely fast hot module replacement (HMR) and production builds.
* **Styling & Assets**:
  * **TailwindCSS (v3)** - Utility-first CSS framework for flexible, responsive, and clean design.
  * **Lucide React** - Modern and responsive icon library.
* **Database (DB)**:
  * **Firebase Firestore (Cloud Firestore)** - Google's cloud-hosted, scalable NoSQL database for real-time data synchronization.
  * **LocalStorage Fallback**: If Firebase configuration credentials are not provided (`.env.local`), the app automatically runs in local sandbox mode utilizing the browser's **Local Storage**.

### 🏢 Core Features
1. **Financial Dashboard**: Displays metrics such as monthly revenue, outstanding payments, room occupancy rates, and visual charts.
2. **Interactive Room Grid**: Visual representation of rooms per floor, status filters, and digital inventory checksheets.
3. **Utility Calculator**: Calculates water and electricity charges automatically based on meter readings.
4. **Smart Invoicing & Dynamic QR Code**: Generates PDF invoices and dynamic **PromptPay QR Codes** containing the exact total amount.
5. **LINE Screenshot Mode**: Resizes bills and receipts into a compact mobile layout with a single-click **"Save Image"** (PNG) button.
6. **Maintenance Ticket Board**: A Kanban-style system to monitor repair requests (Pending, In Progress, Resolved).
7. **CEO Accounting module**: Income vs Expense ledger with automatic revenue syncing for profit/loss calculation.
