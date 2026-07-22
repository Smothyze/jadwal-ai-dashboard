# PRD Lengkap: Jadwal.ai — AI Staff Scheduling Assistant untuk UMKM

**Versi:** 2.0 (Konsolidasi — siap dipakai sebagai acuan build)
**Tim:** Technical Lead / Business & Growth Lead / Design & Operations Lead

---

## 0. Cara Baca Dokumen Ini

Dokumen ini digabung jadi satu supaya bisa langsung diserahkan ke AI coding agent tanpa perlu dokumen tambahan. Dua kategori isi:

- 🟢 **Solid** — requirement, data model, API contract, template pesan. Boleh langsung diimplementasikan.
- 🟡 **Asumsi default** — angka/aturan bisnis yang belum divalidasi ke pasar nyata (ditandai jelas di tiap section). AI agent boleh implementasikan sebagai default, TAPI harus dibuat *configurable*, bukan hardcode permanen, supaya gampang diubah begitu hasil validasi (Fase 0) keluar.

---

## 1. Problem Statement

Owner UMKM retail/F&B (5–30 karyawan) mengatur jadwal shift, cuti, tukar shift, dan payroll manual lewat Excel/WhatsApp grup. Ini memakan waktu, rawan human error, dan owner tidak punya visibility real-time ke labor cost.

## 2. Goals

| # | Goal | Metrik |
|---|------|--------|
| G1 | Kurangi waktu owner bikin jadwal mingguan | Dari ~2-3 jam/minggu → <30 menit/minggu |
| G2 | Kurangi kesalahan payroll/lembur | Error rate <2% (fase P1) |
| G3 | Karyawan self-service request tanpa training | >80% request selesai tanpa eskalasi manual |
| G4 | Owner dapat visibility labor cost real-time | Owner cek laporan minimal 1x/minggu |
| G5 | Validasi willingness-to-pay pasar | 5 paying pilot dalam 2 bulan setelah MVP live |

## 3. Non-Goals (v1)

- Payroll & perhitungan pajak/BPJS otomatis (masuk P2)
- Integrasi mendalam ke POS (termasuk Airon) — standalone dulu
- ML-based demand forecasting — pakai rule-based di v1
- Aplikasi mobile native — WhatsApp satu-satunya interface
- Multi-lokasi/multi-cabang

## 4. Persona

**Owner ("Bu Rina")** — 8-20 karyawan, kelola jadwal manual, tidak ada admin HR dedicated, mobile-first.
**Karyawan ("Andi")** — staff kasir/barista, sering tukar shift dadakan, terbiasa WhatsApp.

## 5. User Stories

Lihat Section 7 (Requirements) — tiap requirement sudah dipetakan ke acceptance criteria yang mencakup user story-nya.

---

## 6. Arsitektur Teknis

**Stack:**
- Backend: NestJS + TypeScript
- Database: PostgreSQL + Prisma ORM
- Cache/session: Redis (state percakapan multi-turn WhatsApp, TTL 10 menit)
- Channel: WhatsApp Cloud API (direct Meta)
- Intent parsing: Gemini Flash (klasifikasi dasar) → fallback Claude (kasus ambiguous/reasoning kompleks)

**Struktur modul (NestJS):**
```
src/
  whatsapp/       # webhook handler, signature verification, message router
  intent/         # intent classification service
  scheduling/     # schedule generation engine, constraint checker
  leave-request/  # leave request flow
  shift-swap/     # shift swap flow
  employee/       # employee CRUD
  business/       # tenant/business config
  notification/   # outbound WhatsApp message sender
```

### 6.1 Data Model (Prisma Schema)

```prisma
model Business {
  id            String   @id @default(cuid())
  name          String
  timezone      String   @default("Asia/Jakarta")
  maxHoursPerDay    Int  @default(8)   // 🟡 asumsi default, configurable per business
  minStaffPerShift  Int  @default(2)   // 🟡 asumsi default, configurable per business
  createdAt     DateTime @default(now())
  employees     Employee[]
  owners        Owner[]
  shifts        Shift[]
  leaveRequests LeaveRequest[]
  swapRequests  ShiftSwapRequest[]
}

model Owner {
  id           String   @id @default(cuid())
  whatsappNo   String   @unique
  businessId   String
  business     Business @relation(fields: [businessId], references: [id])
}

model Employee {
  id           String   @id @default(cuid())
  name         String
  whatsappNo   String   @unique
  role         String?
  isActive     Boolean  @default(true)
  businessId   String
  business     Business @relation(fields: [businessId], references: [id])
  shifts       Shift[]
  leaveRequests LeaveRequest[]
  swapRequestsFrom ShiftSwapRequest[] @relation("RequestingEmployee")
  swapRequestsTo   ShiftSwapRequest[] @relation("TargetEmployee")
  createdAt    DateTime @default(now())
}

model Shift {
  id          String   @id @default(cuid())
  date        DateTime
  startTime   String   // format "HH:mm"
  endTime     String
  employeeId  String
  employee    Employee @relation(fields: [employeeId], references: [id])
  businessId  String
  business    Business @relation(fields: [businessId], references: [id])
  status      ShiftStatus @default(DRAFT)
  createdAt   DateTime @default(now())
}

enum ShiftStatus {
  DRAFT
  PUBLISHED
}

model LeaveRequest {
  id          String   @id @default(cuid())
  employeeId  String
  employee    Employee @relation(fields: [employeeId], references: [id])
  businessId  String
  business    Business @relation(fields: [businessId], references: [id])
  date        DateTime
  reason      String
  status      RequestStatus @default(PENDING)
  createdAt   DateTime @default(now())
  decidedAt   DateTime?
}

model ShiftSwapRequest {
  id                    String   @id @default(cuid())
  shiftId               String
  requestingEmployeeId  String
  requestingEmployee    Employee @relation("RequestingEmployee", fields: [requestingEmployeeId], references: [id])
  targetEmployeeId      String
  targetEmployee        Employee @relation("TargetEmployee", fields: [targetEmployeeId], references: [id])
  businessId            String
  business              Business @relation(fields: [businessId], references: [id])
  status                RequestStatus @default(PENDING)
  createdAt             DateTime @default(now())
  decidedAt             DateTime?
}

enum RequestStatus {
  PENDING
  APPROVED
  REJECTED
}
```

### 6.2 API Endpoints (internal, dipanggil dari webhook handler & dashboard)

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | `/webhook/whatsapp` | Terima incoming message dari Meta Cloud API |
| GET | `/webhook/whatsapp` | Verifikasi webhook (hub.challenge) |
| POST | `/schedule/generate` | Trigger AI generate draft jadwal (body: `businessId`, `weekStartDate`) |
| PATCH | `/schedule/:id/edit` | Edit satu slot shift di draft |
| POST | `/schedule/:id/publish` | Finalize & broadcast jadwal ke karyawan |
| POST | `/leave-request` | Buat leave request baru |
| PATCH | `/leave-request/:id/decide` | Owner approve/reject (body: `decision: "approved"|"rejected"`) |
| POST | `/shift-swap` | Buat shift swap request |
| PATCH | `/shift-swap/:id/decide` | Owner approve/reject swap |
| GET | `/dashboard/summary?businessId=` | Metrik dashboard (karyawan aktif, shift minggu ini, pending count, estimasi labor cost) |

**Response format standar:**
```json
{
  "success": true,
  "data": { },
  "error": null
}
```

---

## 7. Requirements & Acceptance Criteria

### P0 — Must Have

| Requirement | Acceptance Criteria |
|---|---|
| Request cuti via WhatsApp natural language | Given karyawan kirim pesan dengan tanggal & alasan, When intent classifier mendeteksi REQUEST_LEAVE, Then `LeaveRequest` tercatat status PENDING dan owner menerima notifikasi dalam <5 menit |
| Request tukar shift | Given dua karyawan sepakat tukar shift, When salah satu konfirmasi ke bot, Then sistem cek validitas (tidak bentrok, tidak melebihi `maxHoursPerDay`), lalu kirim ke owner untuk approval |
| Owner approve/reject dari chat | Given ada request PENDING, When owner reply "oke"/"tolak" atau variasinya, Then status ter-update dan karyawan diberi tahu otomatis |
| AI generate draft jadwal mingguan | Given data karyawan aktif & leave yang sudah APPROVED, When owner trigger `/schedule/generate`, Then sistem hasilkan draft tanpa: (a) double-booking, (b) melebihi `maxHoursPerDay`, (c) menjadwalkan karyawan yang cuti disetujui |
| Owner edit draft sebelum publish | Given draft berstatus DRAFT, When owner ubah satu slot, Then sistem re-validasi constraint dan update tanpa merusak slot lain |
| Broadcast jadwal final | Given draft di-publish, When status berubah PUBLISHED, Then tiap karyawan terkait menerima jadwal personal via WhatsApp dalam <2 menit |
| Validasi bentrok jadwal | Sistem harus reject percobaan assign karyawan ke 2 shift bersamaan atau melebihi jam kerja maksimal harian |

### P1 — Nice to Have

| Requirement | Catatan |
|---|---|
| Laporan labor cost mingguan | Estimasi = total jam kerja × rate per karyawan (butuh field rate baru di `Employee`) |
| Reminder H-1 shift | Cron job kirim reminder otomatis jam 20:00 hari sebelumnya |
| Riwayat kehadiran per karyawan | Read-only view dari `Shift` history |
| Voice note input | Transkripsi via Gemini/Whisper sebelum masuk intent classifier |
| Recurring shift template | Simpan pola shift mingguan, tinggal apply tiap minggu |

### P2 — Future

- Payroll penuh (gaji, lembur, potongan, slip gaji) — butuh riset regulasi ketenagakerjaan mendalam sebelum implementasi
- Integrasi POS untuk demand-based scheduling
- Multi-cabang
- RAG-based company policy Q&A (lihat diskusi sebelumnya — hanya relevan kalau pilot customer eksplisit minta)

---

## 8. Spesifikasi Intent Classification

**Daftar intent yang harus dikenali:**

| Intent | Trigger Contoh |
|---|---|
| `REQUEST_LEAVE` | "mau izin tanggal 21 juli", "cuti besok ya" |
| `REQUEST_SHIFT_SWAP` | "mau tukar shift sama Budi hari Sabtu" |
| `CHECK_SCHEDULE` | "jadwal aku minggu ini apa aja?" |
| `APPROVE_REQUEST` / `REJECT_REQUEST` | "oke", "setuju", "tolak", "gak bisa" (khusus dari nomor owner, dalam konteks ada request PENDING) |
| `GENERATE_SCHEDULE` | "buatkan jadwal minggu depan" (khusus owner) |
| `UNKNOWN` | Tidak cocok kategori manapun → fallback ke Claude untuk klarifikasi |

**Output wajib berupa structured JSON:**
```json
{
  "intent": "REQUEST_LEAVE",
  "confidence": 0.92,
  "extracted": {
    "date": "2026-07-21",
    "reason": "acara keluarga",
    "employeeWhatsappNo": "+62812xxxxxxx"
  },
  "needsClarification": false
}
```

Jika `confidence < 0.6` atau field tanggal tidak bisa diparsing (misal "bulan depan" tanpa tanggal jelas) → set `needsClarification: true`, sistem balas minta klarifikasi, JANGAN langsung create record dengan data ambigu.

---

## 9. Template Pesan WhatsApp

Semua pesan outbound harus konsisten pakai nada ramah, bahasa Indonesia informal, tanpa jargon teknis.

**Konfirmasi jadwal dikirim (CHECK_SCHEDULE):**
> "Halo {nama}, jadwal kamu minggu ini: {daftar_shift}."

**Konfirmasi leave request diterima:**
> "Oke, request cuti tanggal {tanggal} sudah aku kirim ke owner. Nanti aku kabari kalau sudah diputuskan ya."

**Notifikasi ke owner (ada request pending):**
> "Ada request {jenis_request} dari {nama_karyawan} untuk tanggal {tanggal}. Balas 'oke' untuk setuju atau 'tolak' untuk menolak."

**Notifikasi hasil approval ke karyawan:**
> "Request {jenis_request} tanggal {tanggal} sudah {disetujui/ditolak} owner. {jika disetujui: 'Jadwal kamu sudah diperbarui.'}"

**Broadcast jadwal final (per karyawan):**
> "Jadwal kamu minggu {tanggal_mulai}–{tanggal_selesai} sudah final: {daftar_shift}. Ada pertanyaan langsung chat aja ya."

**Klarifikasi (needsClarification: true):**
> "Maaf, aku belum yakin maksudnya. Bisa diperjelas tanggal/hari yang dimaksud?"

---

## 10. Edge Case & Handling Rules

| Skenario | Penanganan |
|---|---|
| Pesan ambigu (tanggal tidak jelas, intent campur) | `needsClarification: true`, bot tanya balik, JANGAN buat record dengan asumsi |
| Owner tidak respons request dalam waktu lama | 🟡 Default: reminder otomatis ke owner setelah 24 jam belum diputuskan (configurable). Status tetap PENDING, tidak auto-approve/reject |
| Nomor WhatsApp karyawan berubah | Owner/admin update via dashboard (bukan self-service karyawan, untuk mencegah fraud) |
| Karyawan resign di tengah jadwal yang sudah PUBLISHED | Shift yang belum lewat otomatis masuk status "perlu reassign", notifikasi ke owner, TIDAK auto-hapus dari histori |
| Dua request bentrok untuk slot yang sama | First-come-first-serve untuk masuk antrian approval, tapi validasi constraint tetap jalan saat owner approve — kalau sudah keburu bentrok karena approval lain, sistem kasih warning ke owner sebelum konfirmasi final |
| Karyawan baru belum ada di sistem kirim pesan | Bot balas: nomor belum terdaftar, arahkan hubungi owner untuk didaftarkan |
| Request cuti untuk tanggal yang sudah lewat | Ditolak otomatis oleh sistem dengan pesan penjelasan, tidak diteruskan ke owner |
| Shift swap antara karyawan beda role (misal kasir ↔ barista) | 🟡 Default: sistem izinkan tapi kasih warning ke owner saat approval — final call tetap di owner |

---

## 11. Business Rules & Constraint (🟡 Default — perlu divalidasi)

| Rule | Default Value | Catatan |
|---|---|---|
| Jam kerja maksimal per hari | 8 jam | Harus configurable per business, bukan hardcode. Perlu dicek ke aturan ketenagakerjaan resmi & kesepakatan tiap bisnis — saya bukan sumber otoritatif untuk ini, sebaiknya dikonfirmasi ke referensi hukum ketenagakerjaan Indonesia sebelum dipakai produksi |
| Minimum staff per shift | 2 orang | Configurable per business, per shift type |
| Batas waktu owner merespons sebelum reminder | 24 jam | Configurable |
| Batas minimal H- pengajuan cuti | Tidak dibatasi di v1 | 🟡 Perlu didiskusikan — apakah owner mau kebijakan H-3 minimal? |

---

## 12. Non-Functional Requirements

- **Multi-tenancy:** semua data terisolasi per `businessId` sejak awal skema, meski v1 hanya single-location per business
- **Keamanan webhook:** validasi signature dari Meta di setiap incoming request
- **Keamanan data:** kolom sensitif (rate gaji, jika P1 aktif) di-encrypt at rest; access control granular (owner hanya bisa lihat data business miliknya)
- **Audit log:** setiap approve/reject dicatat (siapa, kapan, keputusan apa) — untuk transparansi dan kepercayaan owner ke sistem
- **Idempotency:** webhook handler harus idempotent (WhatsApp bisa retry delivery), gunakan message ID dari Meta untuk dedup

---

## 13. Test Plan / Acceptance Testing

| Test Case | Expected Result |
|---|---|
| Karyawan kirim "mau izin tanggal 21 juli ya" | LeaveRequest dibuat, status PENDING, owner dapat notifikasi |
| Karyawan kirim "mau izin" tanpa tanggal | Bot minta klarifikasi tanggal, TIDAK buat record |
| Owner reply "oke" saat ada 1 request pending | Request jadi APPROVED, karyawan dapat notifikasi |
| Owner reply "oke" saat ada 2+ request pending sekaligus | Bot minta klarifikasi request mana yang dimaksud (jangan asumsi yang pertama) |
| Generate jadwal dengan karyawan yang punya leave APPROVED di minggu itu | Draft tidak menjadwalkan karyawan tsb di tanggal itu |
| Generate jadwal yang menyebabkan double-booking | Sistem harus reject/skip, bukan generate jadwal invalid |
| Owner edit 1 slot shift di draft | Slot lain tidak berubah, constraint re-validated |
| Publish jadwal | Semua karyawan terkait menerima broadcast, status Shift jadi PUBLISHED |
| Request leave untuk tanggal yang sudah lewat | Ditolak otomatis, tidak diteruskan ke owner |
| Webhook menerima pesan duplikat (retry dari Meta) | Tidak membuat record duplikat (idempotency check) |

---

## 14. Spesifikasi Desain (ringkas)

Berdasarkan mockup yang sudah divalidasi arah visualnya:

- **Warna semantik:** hijau = approved/success, kuning = pending, merah = reject/danger — konsisten di semua touchpoint (dashboard & WhatsApp)
- **Dashboard owner:** metric cards (karyawan aktif, shift minggu ini, request pending, estimasi labor cost) di atas, daftar pending approval di tengah, grid jadwal mingguan di bawah
- **WhatsApp UI:** bubble chat standar, bot selalu confirm setelah menerima request sebelum diteruskan ke owner
- Detail spacing, breakpoint, dan state error/loading — didelegasikan ke Design Lead untuk dikembangkan di Figma berdasarkan arah ini, belum final di dokumen ini

---

## 15. Success Metrics

**Leading (minggu 1-4 pilot):**
- % owner berhasil generate jadwal pertama tanpa bantuan tim (target >70%)
- % request selesai end-to-end tanpa eskalasi manual (target >80%)
- Waktu rata-rata owner selesaikan jadwal mingguan (target <30 menit)

**Lagging (bulan 2-3):**
- Retention pilot (target >70% aktif di bulan ke-2)
- 5 paying customer dalam 2 bulan
- NPS >8/10

---

## 16. Timeline & Phasing

| Fase | Durasi | Fokus |
|---|---|---|
| Fase 0: Validasi | Minggu 1-2 | Interview 10-15 owner, konfirmasi pain point & willingness-to-pay |
| Fase 1: Build MVP | Minggu 2-8 | Semua requirement P0 di atas |
| Fase 2: Pilot | Minggu 8-12 | 3-5 pilot gratis, monitoring intensif |
| Fase 3: Iterasi & Monetisasi | Minggu 12+ | Refine, mulai onboarding paying customer, evaluasi P1 |

**Catatan penting:** dokumen ini boleh langsung dipakai AI agent untuk mulai *coding* dari Fase 1 secara paralel dengan Fase 0 — tapi field yang ditandai 🟡 harus tetap dibuat configurable, bukan hardcode, supaya begitu hasil interview owner keluar, penyesuaian tidak perlu ubah kode dari nol.

## 17. Ownership per Role

- **Technical Lead:** semua di Section 6-13
- **Business/Growth Lead:** validasi pasar, isi ulang nilai di Section 11 berdasarkan data real, pricing
- **Design/Operations Lead:** detail final Section 14 di Figma, onboarding flow, dokumentasi SOP

---

*Dokumen v2.0 — konsolidasi dari PRD v1.0 + spesifikasi teknis, intent classification, template pesan, edge case, test plan, dan desain. Field bertanda 🟡 wajib dibuat configurable di implementasi.*