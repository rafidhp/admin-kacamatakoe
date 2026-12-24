# GEMINI.md — Panduan Pengembangan `admin-kacamatakoe`

Dokumen ini adalah sumber kebenaran utama (*single source of truth*) bagi AI coding agent dan developer dalam mengembangkan **Admin Dashboard KacamataKoe**. Setiap perubahan kode, rancangan database, komponen UI, maupun penambahan fitur wajib mengikuti konteks dan aturan di bawah ini.

---

## 1. Konteks Proyek & Visi Arsitektur

- **Nama Bisnis**: **KacamataKoe** (toko/optik kacamata).
- **Tujuan Aplikasi Ini (`admin-kacamatakoe`)**: Panel admin **privat** untuk mengelola seluruh operasional katalog optik (kategori, lensa, kacamata, produk lainnya, produk unggulan, dan nantinya promo/diskon serta analitik). Hanya admin yang berhak mengakses aplikasi ini.
- **Rencana Integrasi Website Customer (Tahap Berikutnya)**:
  - Akan dibuat website **Client / Customer** terpisah untuk pelanggan melihat katalog, mencari produk, dan menerima update terbaru secara langsung.
  - Kedua aplikasi (Admin & Customer) akan berbagi **database Turso / LibSQL yang sama** atau berkomunikasi melalui **API** yang sinkron.
  - Karena itu, setiap perubahan skema database di `src/server/db/schema.ts` harus mempertimbangkan kebutuhan tampilan website customer (seperti `slug`, `isFeatured`, `status`, urutan gambar, data analitik kunjungan & klik produk, serta promo).
- **Pengguna Utama (Admin)**:
  - Admin bukan pengguna teknis yang terbiasa dengan aplikasi web rumit.
  - **Prioritas UX**: alur sederhana, label bahasa Indonesia yang mudah dipahami, sedikit jargon teknis, validasi & pesan error yang jelas, dan langkah konfirmasi yang aman.

---

## 2. Tech Stack & Perintah Penting

Berdasarkan struktur proyek saat ini:

- **Framework**: Next.js `15.2.3` (App Router, Turbopack), React `19`, TypeScript `5.8`.
- **Styling & UI**: Tailwind CSS v4 (`src/styles/globals.css`), `shadcn` v4 (`@base-ui/react`), `lucide-react`, `sonner` (toast), font **Poppins** (`next/font/google` di `src/app/layout.tsx`).
- **Database & ORM**: Drizzle ORM `0.45.2` + LibSQL / Turso (`@libsql/client`).
  - Konfigurasi koneksi: `src/server/db/index.ts`.
  - Skema tabel & relasi: `src/server/db/schema.ts`.
  - Seeder: `src/server/db/seed.ts`.
- **Autentikasi**: NextAuth v5 beta (`next-auth@5.0.0-beta.25`) dengan Google Provider & Drizzle Adapter (`src/server/auth/config.ts`). Middleware proteksi route `/dashboard/:path*` ada di `src/middleware.ts`.
- **Validasi**: `zod` (`src/lib/validations/`).
- **Interaksi & Upload**: `@dnd-kit/core` + `@dnd-kit/sortable` (urutan gambar), `axios`, chunked upload API di `src/app/api/uploads/*`, serta `src/lib/upload-storage.ts` & `src/lib/github-storage.ts`.
- **Auto-Save Draft**: `src/app/api/product-drafts/route.ts` (tabel `productDrafts`).
- **Package Manager**: `npm` (`packageManager: "npm@11.18.0"`).

### Scripts (`package.json`)
- `npm run dev` — menjalankan dev server dengan Turbopack.
- `npm run check` — menjalankan `next lint && tsc --noEmit`.
- `npm run db:generate` / `npm run db:push` / `npm run db:migrate` — manajemen skema Drizzle.
- `npm run db:seed` — menjalankan `src/server/db/seed.ts`.
- `npm run db:fresh` — reset SQLite lokal + push + seed.
- `npm run db:turso-fresh` — reset Turso + push + seed.
- `npm run db:studio` — membuka Drizzle Studio.

---

## 3. Struktur Folder & Status Saat Ini

```text
src/
├── app/
│   ├── api/
│   │   ├── auth/[...nextauth]/route.ts
│   │   ├── product-drafts/route.ts       # Auto-save draft form produk (per user)
│   │   ├── uploads/{start,chunk,complete,abort,delete}/
│   │   └── users/route.ts
│   ├── dashboard/
│   │   ├── layout.tsx                    # Sidebar + Header + Breadcrumb wrapper
│   │   ├── page.tsx                      # [Placeholder] Dashboard analitik
│   │   ├── categories/                   # [Aktif] CRUD lengkap (acuan pola kode)
│   │   ├── lenses/                       # [Aktif] CRUD lengkap (acuan pola kode)
│   │   ├── glasses/                      # [Sebagian] List placeholder, Create (Step 1-2 jalan, Step 3 perlu perbaikan UI, Step 4 dummy), Edit placeholder
│   │   └── other-products/               # [Placeholder] Belum diimplementasikan
│   ├── layout.tsx                        # Load font Poppins & global providers
│   └── page.tsx                          # Halaman login admin
├── components/
│   ├── app-layout/                       # AppSidebar, AppHeader, NavMain, NavUser, NavigationLoader
│   ├── categories/                       # CategoryHeader, CategoryTable, CategoryForm
│   ├── lenses/                           # LensHeader, LensTable, LensForm
│   ├── glasses/                          # GlassesHeader, GlassesForm, types.ts, form/
│   │   └── form/
│   │       ├── basic-info.tsx            # Step 1: Informasi dasar
│   │       ├── glasses-image.tsx         # Step 2: Upload & sortable foto
│   │       ├── sortable-image.tsx
│   │       ├── glasses-variant.tsx       # Step 3: Atribut & varian (UI perlu disederhanakan)
│   │       ├── variant-image-modal.tsx
│   │       └── preview.tsx               # Step 4: Placeholder preview customer
│   ├── multi-step-form.tsx               # Komponen wizard reusable (wajib dipakai ulang)
│   ├── confirmation-dialog.tsx           # Dialog konfirmasi hapus
│   ├── page-breadcrumb.tsx               # Breadcrumb halaman
│   ├── single-combobox.tsx / multi-combobox.tsx
│   └── ui/                               # Komponen dasar shadcn/ui
├── lib/
│   ├── validations/                      # Zod schemas (category.ts, lens.ts)
│   ├── currency.ts, toast.ts, utils.ts, product-variant.ts, chunk.ts
│   └── upload-storage.ts, github-storage.ts
├── server/
│   ├── auth/                             # config.ts, index.ts
│   └── db/                               # index.ts, schema.ts, seed.ts, turso-fresh.ts
└── styles/globals.css                    # Design tokens & tema warna Tailwind v4
```

### Temuan Teknis Penting (Harus Diperhatikan Saat Refactor/Lanjutan)
1. **Keamanan Login Admin (`src/server/auth/config.ts`)**: Pengecekan `existingUser` dengan `role === 'superadmin'` pada callback `signIn` saat ini di-comment (`return true`). Saat siap produksi/sebelum rilis, aktifkan kembali pembatasan role admin agar hanya akun terdaftar yang bisa masuk.
2. **Timestamp Default (`src/server/db/schema.ts`)**: `products.createdAt` memakai `.default(new Date)` (nilai statis saat module di-load). Sebaiknya ubah ke `.$defaultFn(() => new Date())` atau `sql\`(unixepoch())\`` dan tambahkan `updatedAt`.
3. **Relasi Cascade**: Tabel anak produk (`productAdvantages`, `productImages`, `attributes`, `attributeValues`, `productVariants`, `variantAttributes`) sebaiknya menambahkan `onDelete: "cascade"` agar penghapusan produk tidak gagal karena foreign key constraint.
4. **Seeder Kategori (`src/server/db/seed.ts`)**: Saat ini kategori masih berisi data dummy `'test'`. Perlu diganti dengan kategori optik yang realistis (kacamata & non-kacamata).

---

## 4. Cakupan Fitur MVP (Sesuai Sidebar `NavMain`)

Menu sidebar saat ini: **Dashboard**, **Kategori**, **Lensa**, **Kacamata**, **Produk Lainnya**, **Settings**.

### 4.1 Dashboard (`/dashboard`) — *Target MVP*
Tampilkan ringkasan yang mudah dibaca sekilas oleh pemilik optik:
- **Kartu KPI Utama**:
  1. Total kunjungan website customer (hari ini / 7 hari / 30 hari + persentase perubahan jika ada data pembanding).
  2. Total klik produk (periode yang dipilih).
  3. Total produk aktif (dipisah ringkas: jumlah Kacamata & Produk Lainnya).
  4. Slot Produk Unggulan terpakai (misal `5 / 8`).
- **Grafik Kunjungan & Klik**: Tren harian (7 hari / 30 hari terakhir) kunjungan website customer vs klik produk.
- **Produk Paling Sering Diklik (Top Clicked Products)**: Daftar 5–10 produk teratas dengan thumbnail, nama, tipe (Kacamata / Lainnya), dan jumlah klik.
- **Daftar Produk Unggulan Aktif**: Akses cepat untuk melihat produk mana saja yang sedang di-pin ke halaman utama website customer.
- **Peringatan Stok Menipis / Habis**: Daftar varian dengan stok rendah (misal `<= 3` atau `0`) agar admin bisa segera restock.
- **Aksi Cepat**: Tombol langsung ke `Tambah Kacamata`, `Tambah Produk Lainnya`, dan `Kelola Kategori`.
- *Catatan*: Sebelum website customer live, boleh tampilkan *empty state* yang rapi atau helper seed data analitik dummy untuk development (ditandai jelas sebagai data uji).

### 4.2 Kategori (`/dashboard/categories`) — *Target MVP*
- Fitur CRUD dasar sudah ada dan berjalan; gunakan sebagai referensi pola kode.
- Mendukung dua jenis kategori melalui kolom `isGlasses` (`boolean`):
  - `isGlasses: true` → Kategori untuk **Kacamata** (dipakai pada form Kacamata).
  - `isGlasses: false` → Kategori untuk **Produk Lainnya** (dipakai pada form Produk Lainnya).
- **Kebutuhan Seeder (`src/server/db/seed.ts`)**: Ganti data `'test'` dengan kategori optik realistis yang idempoten (tidak duplikat jika dijalankan ulang), contohnya:
  - **Kacamata (`isGlasses: true`)**:
    - *Kacamata Dewasa* — Koleksi frame kacamata harian untuk dewasa.
    - *Kacamata Pria* — Desain frame maskulin, tegas, dan klasik untuk pria.
    - *Kacamata Wanita* — Koleksi frame stylish dan ringan untuk wanita.
    - *Kacamata Anak* — Frame lentur, aman, dan nyaman untuk anak-anak.
    - *Kacamata Hitam / Sunglasses* — Frame dengan perlindungan sinar UV untuk aktivitas luar ruang.
    - *Kacamata Baca / Plus* — Frame khusus untuk membantu penglihatan jarak dekat.
    - *Kacamata Sport / Outdoor* — Frame kokoh dan anti-selip untuk olahraga dan aktivitas aktif.
  - **Produk Lainnya (`isGlasses: false`)**:
    - *Cairan & Pembersih Lensa* — Spray pembersih, tisu basah, dan kit perawatan lensa.
    - *Lap Microfiber* — Kain pembersih halus anti-gores untuk lensa.
    - *Kotak & Case Kacamata* — Hardcase, softcase, dan pouch penyimpanan frame.
    - *Tali & Rantai Kacamata* — Strap sport dan rantai dekoratif agar kacamata tidak mudah jatuh.
    - *Aksesoris & Perawatan* — Nosepad, obeng mini, clip-on, dan perlengkapan optik lainnya.
    - *Lensa Kontak / Softlens* — Produk softlens dan cairan perendamnya (jika dijual).

### 4.3 Lensa (`/dashboard/lenses`) — *Target MVP (Sudah Berjalan)*
- Fitur tab **Lensa** sudah berjalan sebagaimana mestinya.
- Jangan ubah perilaku CRUD yang sudah berjalan kecuali ada perbaikan bug atau kebutuhan integrasi relasi dengan varian kacamata.
- Gunakan pola halaman, header, tabel, form modal, Zod schema, dan server action di modul ini sebagai standar kode modul lain.

### 4.4 Kacamata (`/dashboard/glasses`) — *Fitur Inti MVP*
- **Halaman Daftar (`/dashboard/glasses`)**:
  - Tabel daftar kacamata dengan: foto utama (thumbnail), kode kacamata (`glassesCode`), nama, kategori, rentang harga, total stok varian, status **Unggulan** (toggle cepat dengan validasi kuota maksimal), dan aksi (Edit / Hapus dengan `ConfirmationDialog`).
  - Dilengkapi pencarian sederhana (nama/kode) dan filter kategori / unggulan.
- **Form Tambah (`/dashboard/glasses/create`) & Edit (`/dashboard/glasses/[id]/edit`)**:
  - Menggunakan `MultiStepForm` yang sudah ada dan auto-save draft (`productDrafts`).
  - **Step 1 — Informasi Dasar (`basic-info.tsx`)**: Sebagian sudah rampung. Pilih kategori (`isGlasses: true`), nama kacamata, kode kacamata (`glassesCode`), deskripsi, keunggulan produk (`advantages`).
  - **Step 2 — Foto Kacamata (`glasses-image.tsx`)**: Sebagian sudah rampung. Upload chunked & urutkan gambar dengan drag-and-drop (`@dnd-kit`).
  - **Step 3 — Varian Kacamata (`glasses-variant.tsx`)**:
    - Alur logika sudah mengarah benar (mendefinisikan atribut seperti Warna/Ukuran, membuat kombinasi varian, mengaitkan foto ke varian, menentukan harga & stok).
    - **Prioritas Perbaikan UX/UI**: Sederhanakan tampilan yang saat ini terasa padat/membingungkan bagi admin non-teknis. Gunakan pemisahan visual yang jelas antara:
      1. *Atribut Varian* (mis. Warna Frame, Ukuran) dalam kartu rapi dengan tombol tambah yang jelas.
      2. *Tabel / Daftar Kombinasi Varian* yang ringkas (foto mini, kombinasi atribut, harga Rupiah, stok, opsi terapkan harga/stok ke semua varian sekaligus).
      3. *Teks bantuan singkat* (helper text) dalam bahasa Indonesia sederhana.
  - **Step 4 — Preview (`preview.tsx`)**:
    - Saat ini masih placeholder teks. Bangun **dummy preview** menyerupai tampilan halaman detail produk di website customer nantinya (galeri foto + thumbnail, badge kategori & unggulan, kode kacamata, nama, harga/rentang harga, pemilih warna/varian interaktif, pilihan jenis lensa dummy/dari master data, daftar keunggulan, dan deskripsi).
    - Beri badge/keterangan halus di bagian atas bahwa ini adalah *Simulasi Tampilan Website Customer*.
  - **Submit Final**: Simpan atomik (transaksi database) ke `products` (`productType: 'glasses'`), `productAdvantages`, `productImages`, `attributes`, `attributeValues`, `productVariants`, `variantAttributes`, lalu hapus draft terkait di `productDrafts` dan redirect ke `/dashboard/glasses`.

### 4.5 Produk Lainnya (`/dashboard/other-products`) — *Target MVP*
- Digunakan untuk menjual produk optik selain kacamata (aksesoris, pembersih, case, tali, softlens, dll.).
- **Wajib Reuse Component**: Gunakan kembali `MultiStepForm`, komponen informasi dasar, upload foto, pengelola atribut/varian, dan preview yang sudah dibuat untuk Kacamata (ekstrak ke komponen bersama misalnya di `src/components/products/` bila perlu agar tidak duplikat kode).
- **Perbedaan Utama vs Kacamata**:
  - `productType: 'other'`.
  - Pilihan kategori hanya menampilkan kategori dengan `isGlasses: false`.
  - **Tidak menggunakan data lensa** (`lensesId: null`, dan preview tidak menampilkan pilihan jenis lensa).
  - `glassesCode` tidak wajib / disembunyikan (atau opsional sebagai SKU jika dibutuhkan).
- Mendukung fitur **Produk Unggulan** yang sama (berbagi aturan batas maksimal).

### 4.6 Produk Unggulan (Featured Products) — *Target MVP*
- Admin bisa menandai beberapa produk dari **Kacamata** maupun **Produk Lainnya** sebagai produk unggulan yang akan tampil menonjol di halaman utama website customer.
- **Batas Maksimal**: Terapkan batas maksimal yang tegas lewat satu konstanta di `src/lib/constants.ts`, misalnya:
  - Rekomendasi default: `MAX_FEATURED_PRODUCTS = 8` (total gabungan Kacamata + Produk Lainnya), atau `MAX_FEATURED_GLASSES = 4` & `MAX_FEATURED_OTHER_PRODUCTS = 4`.
  - Saat kuota penuh, tampilkan toast/pesan informatif (misalnya: *"Maksimal 8 produk unggulan telah tercapai. Nonaktifkan salah satu produk unggulan terlebih dahulu."*).
- Sediakan toggle bintang/pin yang jelas langsung dari tabel Kacamata & Produk Lainnya (serta opsional pada halaman form).

### 4.7 Settings (`/dashboard/settings`) — *Di Luar MVP*
- Untuk MVP kali ini, biarkan terlebih dahulu / jangan prioritaskan implementasi halaman settings.

---

## 5. Agenda Non-MVP & Rancangan Skema Database

Fitur **Diskon & Promo** serta **Analitik Customer** disiapkan skemanya sejak sekarang agar saat website customer atau fitur promo dikerjakan, tidak perlu migrasi besar yang merusak data.

### 5.1 Tambahan Kolom pada Tabel `products` (MVP + Persiapan Customer)
- `isFeatured`: `integer({ mode: "boolean" }).notNull().default(false)` — penanda produk unggulan.
- `featuredOrder`: `integer()` — opsional, urutan tampil produk unggulan di website customer.
- `slug`: `text({ length: 255 }).unique()` — untuk URL SEO-friendly di website customer (contoh: `/produk/frame-titanium-hitam-kkm01`).
- `status`: `text({ enum: ["draft", "active", "archived"] }).notNull().default("active")` — kontrol tampil/sembunyi produk di website customer tanpa harus menghapus data.
- `viewCount`: `integer().notNull().default(0)` — *counter* cepat total klik/lihat produk (untuk sorting cepat di dashboard/katalog).
- `updatedAt`: `integer({ mode: "timestamp" }).$defaultFn(() => new Date())` — melacak pembaruan terakhir.

### 5.2 Rancangan Skema Diskon & Promo (Agenda Non-MVP)
Tabel `promos` yang sudah ada saat ini (`id`, `name`, `type`, `description`, `image`, `startDate`, `endDate`, `discountPercent`) perlu disempurnakan agar fleksibel untuk kebutuhan nyata optik:

```ts
// Usulan pengembangan tabel promos (Agenda Diskon/Promo)
export const promoTypes = ["discount", "promo", "bundle"] as const;
export const discountValueTypes = ["percentage", "fixed"] as const;

// Kolom tambahan yang direkomendasikan di tabel promos:
// - discountType: text({ enum: discountValueTypes }).notNull().default("percentage")
// - discountPercent: integer()                  // dipakai jika discountType === 'percentage' (1-100)
// - discountAmount: numeric({ mode: "number" }) // dipakai jika discountType === 'fixed' (nominal Rp)
// - maxDiscountAmount: numeric({ mode: "number" }) // opsional, batas maksimal potongan untuk persen
// - minPurchaseAmount: numeric({ mode: "number" }) // opsional, syarat minimal belanja
// - isActive: integer({ mode: "boolean" }).notNull().default(true)
// - showAsBanner: integer({ mode: "boolean" }).notNull().default(false) // tampil di hero/banner customer
// - createdAt / updatedAt: integer({ mode: "timestamp" })

// Opsional: Relasi many-to-many jika 1 promo bisa berlaku untuk banyak produk/kategori
// atau 1 produk bisa berpindah promo dengan rapi:
// - promoProducts (id, promoId -> promos.id, productId -> products.id)
// - promoCategories (id, promoId -> promos.id, categoryId -> categories.id)
```

> Catatan: Selama MVP, `products.promoId` yang sudah ada boleh dipertahankan sebagai `nullable` agar kompatibel ke belakang, dan UI manajemen promo dikerjakan setelah MVP selesai.

### 5.3 Rancangan Skema Analitik Kunjungan & Klik (Dashboard + Website Customer)
Untuk mendukung grafik tren kunjungan & produk terpopuler di `/dashboard`:
- **`siteVisits`**: Mencatat kunjungan website customer.
  - `id`, `visitorHash` / `sessionId` (opsional, anonim), `pagePath`, `referrer` (opsional), `createdAt` (timestamp + index pada `createdAt`).
- **`productEvents`** (atau **`productClicks`**): Mencatat interaksi produk dari website customer.
  - `id`, `productId` (FK → `products.id` dengan `onDelete: 'cascade'`), `eventType` (`'view' | 'click' | 'whatsapp_click'`), `createdAt` (timestamp + index pada `productId` dan `createdAt`).

---

## 6. Standar Format Kode, Arsitektur & UI/UX

### 6.1 Pola Kode & Slicing Component
- Ikuti pola modul yang sudah berjalan di `src/app/dashboard/categories/` dan `src/app/dashboard/lenses/`:
  - **`page.tsx` harus tetap bersih (clean)**: berfungsi sebagai *Server Component* untuk mengambil data dari database (`db.select()...`), memasang `<PageBreadcrumb />`, lalu melempar data ke komponen di `@/components/<fitur>/`.
  - **Slicing ke `@/components/`**: pisahkan header (`*-header.tsx`), tabel (`*-table.tsx`), form (`*-form.tsx`), dan sub-komponen langkah form ke file terpisah yang fokus dan mudah dirawat.
  - **Mutasi Data**: Gunakan *Server Actions* di `actions.ts` per fitur (`"use server"`), validasi input dengan `zod` dari `src/lib/validations/`, lalu panggil `revalidatePath(...)`.
  - **Tipe Data**: Gunakan `InferSelectModel<typeof table>` dari `drizzle-orm` atau interface eksplisit di `types.ts`.
  - **Hindari duplikasi**: Untuk fitur **Kacamata** dan **Produk Lainnya**, gunakan komponen bersama (`MultiStepForm`, upload gambar, varian, preview) dengan prop konfigurasi seperti `productType`.
- Selalu gunakan path alias `@/` untuk impor internal.
- Jalankan `npm run check` (`next lint && tsc --noEmit`) setelah perubahan besar untuk memastikan tidak ada error tipe atau lint.

### 6.2 Panduan UI & Tema
- **Font**: **Poppins** (`font-sans` sudah terhubung ke `--font-poppins` di `src/styles/globals.css`). Jangan ganti ke font lain.
- **Warna & Token**: Gunakan token warna Tailwind / CSS variable yang sudah disiapkan di `src/styles/globals.css` dan aksen aktif sidebar (`bg-mist-800` / kontras bersih di tema terang). Pertahankan desain yang *clean*, lega (*whitespace* cukup), dan konsisten dengan tampilan yang sudah ada.
- **Komponen UI**: Gunakan komponen dari `@/components/ui/*`, `lucide-react` untuk ikon, `sonner` melalui helper `@/lib/toast.ts` untuk notifikasi sukses/gagal, dan `@/components/confirmation-dialog.tsx` untuk aksi destruktif (hapus).
- **Format Rupiah**: Gunakan helper `@/lib/currency.ts` agar format harga selalu konsisten di seluruh tabel, form, dan preview.

### 6.3 Prinsip UX untuk Admin Non-Teknis
- Semua label, placeholder, tombol, status, toast, dan pesan error menggunakan **Bahasa Indonesia** yang ramah dan jelas.
- Hindari menampilkan istilah teknis database (seperti `UUID`, `productType`, `foreign key`, `null`).
- Setiap aksi penting harus memberi umpan balik visual (*loading spinner*, *toast* sukses/gagal, dan tombol *disabled* saat sedang memproses).
- Berikan *empty state* yang mengarahkan pengguna (misal: *"Belum ada kacamata ditambahkan. Klik 'Tambah Kacamata' untuk memulai."*).
- Pada form multi-step: tampilkan indikator langkah yang jelas, validasi sebelum pindah ke langkah berikutnya (atau beri tanda field mana yang wajib), dan jaga auto-save draft tetap bekerja mulus.

---

## 7. Masukan Agenda Tambahan (Rekomendasi Pasca-MVP)

Berikut beberapa ide yang sangat disarankan untuk dipertimbangkan setelah MVP selesai:

1. **Whitelist & Proteksi Role Admin**: Mengaktifkan kembali filter `role === 'superadmin'` / tabel daftar email admin yang diizinkan di `src/server/auth/config.ts` sebelum website dipublikasikan ke internet.
2. **Tracking Klik Tombol WhatsApp / Konsultasi**: Karena banyak optik lokal di Indonesia mengonversi pelanggan lewat WhatsApp, melacak `whatsapp_click` per produk akan memberi insight produk mana yang bukan hanya sering dilihat, tetapi benar-benar menghasilkan pertanyaan pembelian.
3. **Spesifikasi Dimensi Frame (Khusus Kacamata)**: Kolom opsional di tahap lanjutan seperti *Lebar Lensa (mm)*, *Lebar Bridge/Hidung (mm)*, *Panjang Tangkai (mm)*, dan *Bentuk Frame (Kotak, Bulat, Cat-Eye, Aviator)* untuk mempermudah filter pelanggan di website customer.
4. **Banner & Hero Content Manager (Ringan)**: Pengaturan banner beranda website customer (judul, subjudul, gambar, tautan promo/produk) agar admin bisa memperbarui promo musiman tanpa mengubah kode.
5. **Status Stok & Arsip Produk**: Selain stok per varian, status `draft | active | archived` memudahkan admin menyembunyikan frame yang sudah habis/musiman tanpa kehilangan riwayat analitik klik.
6. **Ekspor Data Katalog (CSV / Excel)**: Berguna untuk rekap stok fisik bulanan atau arsip cadangan pemilik optik.
7. **Pembersihan Draft & File Gambar Yatim (*Orphaned Uploads*)**: Penjadwalan/aksi pembersihan untuk menghapus file gambar yang sempat di-upload tetapi form-nya dibatalkan/tidak pernah disimpan.
8. **Manajemen Cabang / Jam Operasional (Settings)**: Saat menu `/dashboard/settings` mulai dikerjakan, isi dengan pengaturan dasar toko (nomor WhatsApp admin, alamat optik, jam buka, link Google Maps & Instagram) yang langsung ditampilkan di footer website customer.
