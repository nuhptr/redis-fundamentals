# Redis Fundamentals

Repository pembelajaran terstruktur dan referensi praktis untuk **Redis** — mulai dari konsep dasar *in-memory key-value database*, operasi CLI, administrasi server, keamanan, persistensi, manajemen memori, hingga implementasi REST API backend menggunakan **TypeScript + Hono + Bun + `ioredis`** dengan arsitektur **MVC** dan prinsip **SOLID**.

---

## Alur Belajar & Struktur Folder

Folder menggunakan penamaan natural (lowercase kebab-case) yang otomatis tersusun sesuai urutan abjad sekaligus urutan belajar:

```text
redis-fundamentals/
├── concepts/                    # 1. Konsep dasar Redis, in-memory, key-value & use cases
├── data-operations/             # 2. String, range, MSET/MGET, expiration, INCR/DECR, flush
├── execution-and-transactions/  # 3. Bulk pipelining & transaksi atomik MULTI/EXEC
├── monitoring/                  # 4. Real-time MONITOR & manajemen koneksi client
├── security/                    # 5. Network bind, protected mode, ACL & authentication
├── storage-and-memory/          # 6. RDB snapshot persistence & maxmemory eviction
├── typescript-backend/          # 7. Implementasi backend TypeScript + Hono + Bun (MVC & SOLID)
├── config/
│   └── redis.conf               # Contoh konfigurasi custom Redis server
├── input-file.txt               # Contoh file perintah bulk untuk Redis pipeline
└── readme.md
```

---

## Panduan Setup dari Awal Banget

Ikuti langkah-langkah ini secara berurutan jika baru pertama kali mencoba Redis dan project ini di komputer lokal.

### Step 1: Clone Repository

```bash
git clone <url-repository-ini>
cd redis-fundamentals
```

### Step 2: Install Redis Server & CLI

Pilih salah satu cara sesuai sistem operasi Anda:

- **macOS (Homebrew)**
  ```bash
  brew install redis
  ```
- **Ubuntu / Debian (APT)**
  ```bash
  sudo apt update
  sudo apt install redis-server
  ```
- **Docker (Semua OS — tanpa install langsung di host)**
  ```bash
  docker run -d --name redis-local -p 6379:6379 redis:7-alpine
  ```
- **Windows**: Direkomendasikan install via **WSL2 (Ubuntu)** lalu ikuti perintah Ubuntu di atas, atau gunakan **Docker**.

Verifikasi instalasi (untuk instalasi lokal):

```bash
redis-server --version
redis-cli --version
```

### Step 3: Menyiapkan / Generate `config/redis.conf` *(Opsional)*

Repository ini sudah menyertakan [config/redis.conf](./config/redis.conf). Jika Anda ingin membuat atau meng-generate ulang `redis.conf` dari awal di project lain, pilih salah satu cara berikut:

- **Opsi A — Salin dari instalasi Redis lokal**:
  ```bash
  mkdir -p config

  # macOS (Homebrew Apple Silicon)
  cp /opt/homebrew/etc/redis.conf config/redis.conf

  # macOS (Homebrew Intel)
  cp /usr/local/etc/redis.conf config/redis.conf

  # Ubuntu / Debian
  cp /etc/redis/redis.conf config/redis.conf
  ```
- **Opsi B — Unduh template resmi dari GitHub Redis** *(sesuaikan cabang versi, misal `7.4` atau `7.2`)*:
  ```bash
  mkdir -p config
  curl -fsSL https://raw.githubusercontent.com/redis/redis/7.4/redis.conf -o config/redis.conf
  ```
- **Opsi C — Buat file minimal secara manual** *(hanya directive yang dibutuhkan)*:
  ```bash
  mkdir -p config
  cat <<'EOF' > config/redis.conf
  bind 127.0.0.1 -::1
  port 6379
  protected-mode yes
  save 3600 1 300 100 60 10000
  maxmemory 10mb
  maxmemory-policy noeviction
  EOF
  ```

> **Catatan:** Jika memakai `config/redis.conf` bawaan repo ini, pastikan nilai `bind` disesuaikan dengan IP lokal Anda (misal `bind 127.0.0.1 -::1`).

### Step 4: Jalankan Redis Server & Tes Koneksi

Buka **Terminal 1** untuk menjalankan Redis Server:

```bash
# Opsi A: Jalankan Redis dengan konfigurasi default (port 6379)
redis-server

# Opsi B: Jalankan Redis dengan file konfigurasi custom di repo ini
redis-server config/redis.conf
```

*(Jika memakai Docker di Step 2, Redis sudah berjalan otomatis di port `6379`.)*

Buka **Terminal 2** untuk masuk ke `redis-cli` dan verifikasi koneksi:

```bash
redis-cli -h 127.0.0.1 -p 6379
```

Di dalam prompt `redis-cli`, ketik:

```text
127.0.0.1:6379> ping
PONG
```

Jika muncul `PONG`, Redis sudah siap digunakan.

### Step 5: Praktik Materi Berurutan

Buka setiap file `.sh` secara berurutan dari folder `concepts` hingga `storage-and-memory` (lihat urutan pada tabel **Indeks Materi Belajar** di bawah), lalu jalankan perintahnya di `redis-cli`.

Contoh menjalankan bulk pipeline menggunakan `input-file.txt` (materi `execution-and-transactions`):

```bash
redis-cli -h 127.0.0.1 -p 6379 -n 0 --pipe < input-file.txt
```

### Step 6: Setup & Jalankan Backend TypeScript + Hono (`typescript-backend`)

#### 6.1 Install Bun (jika belum terpasang)

- **macOS / Linux**:
  ```bash
  curl -fsSL https://bun.sh/install | bash
  ```
- **Verifikasi**:
  ```bash
  bun --version
  ```

#### 6.2 Install Dependencies & Konfigurasi `.env`

```bash
cd typescript-backend
bun install
cp .env.example .env
```

Default `.env` mengarah ke `127.0.0.1:6379` (DB `0`). Jika Redis lokal mengaktifkan ACL (lihat `security/security.sh`), aktifkan `REDIS_USERNAME` dan `REDIS_PASSWORD` di `.env`.

#### 6.3 Jalankan Hono API Server

```bash
# Mode utama (terhubung ke Redis server lokal di 127.0.0.1:6379)
bun run dev

# Mode offline (menggunakan In-Memory Store, tanpa perlu menyalakan redis-server)
bun run dev:memory
```

Server akan berjalan di `http://localhost:3000`.

#### 6.4 Uji Endpoint dengan `curl` & Jalankan Test Suite

```bash
# Cek health & driver aktif
curl http://localhost:3000/health

# Cek Cache-Aside (panggilan ke-1: source=origin, panggilan ke-2: source=cache)
curl http://localhost:3000/api/users/101
curl http://localhost:3000/api/users/101

# Cek Atomic Rate Limiter
curl -i -H "x-client-id: user-1" http://localhost:3000/api/rate-limit/check

# Jalankan TypeScript strict typecheck & unit/API tests
bun run typecheck
bun test
```

---

## Indeks Materi Belajar

| Urutan | Folder | File | Ringkasan Materi |
| :---: | :--- | :--- | :--- |
| **1** | `concepts/` | [`when-to-use-redis.sh`](./concepts/when-to-use-redis.sh), [`in-memory-database.sh`](./concepts/in-memory-database.sh), [`key-value-database.sh`](./concepts/key-value-database.sh) | Kapan butuh Redis (cache DB/3rd party, delayed job), arsitektur in-memory + dump disk, paradigma key-value |
| **2** | `data-operations/` | [`data-string.sh`](./data-operations/data-string.sh), [`data-range.sh`](./data-operations/data-range.sh), [`data-multiple-string.sh`](./data-operations/data-multiple-string.sh), [`expiration.sh`](./data-operations/expiration.sh), [`increment-decrement.sh`](./data-operations/increment-decrement.sh), [`flush.sh`](./data-operations/flush.sh) | `SET`/`GET`/`DEL`, `SETRANGE`/`GETRANGE`, `MSET`/`MGET`, `EXPIRE`/`SETEX`/`TTL`, `INCR`/`DECR` atomik, `FLUSHDB`/`FLUSHALL` |
| **3** | `execution-and-transactions/` | [`pipeline.sh`](./execution-and-transactions/pipeline.sh), [`transaction.sh`](./execution-and-transactions/transaction.sh) | Bulk insert via `--pipe`, transaksi atomik `MULTI`, `EXEC`, `DISCARD` |
| **4** | `monitoring/` | [`monitor.sh`](./monitoring/monitor.sh), [`server-operation-information.sh`](./monitoring/server-operation-information.sh) | Real-time `MONITOR`, `CLIENT LIST`, `CLIENT ID`, `CLIENT KILL` |
| **5** | `security/` | [`protected-mode.sh`](./security/protected-mode.sh), [`security.sh`](./security/security.sh), [`authentication.sh`](./security/authentication.sh) | Network `bind` & `protected-mode`, ACL (`user ...`), `AUTH <username> <password>` |
| **6** | `storage-and-memory/` | [`persistence.sh`](./storage-and-memory/persistence.sh), [`eviction.sh`](./storage-and-memory/eviction.sh) | Konfigurasi RDB snapshot (`save`), batas memori (`maxmemory`) & `maxmemory-policy` |
| **7** | `typescript-backend/` | [`readme.md`](./typescript-backend/readme.md) | REST API **TypeScript + Hono + Bun + `ioredis`** (Cache-Aside, Rate Limiter, Pipeline, `MULTI`/`EXEC`) |

---

## Inspeksi Cepat Konfigurasi (`redis-cli`)

```bash
config get *            # Tampilkan semua konfigurasi aktif
config get *max*        # Filter konfigurasi yang mengandung kata "max"
config get maxmemory    # Cek batas memori maksimum
config get databases    # Cek jumlah logical database
config get bind         # Cek interface jaringan yang di-bind
config get save         # Cek aturan RDB snapshot persistence
```

---

## Referensi Resmi

- [Redis Official Website](https://redis.io/)
- [Redis Command Reference](https://redis.io/commands/)
- [Redis ACL Documentation](https://redis.io/docs/latest/operate/oss_and_stack/management/security/acl/)
- [Hono Framework](https://hono.dev/)
- [ioredis GitHub Repository](https://github.com/redis/ioredis)
