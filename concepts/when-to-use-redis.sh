# =============================================================================
# Kapan Butuh Redis? (When to Use Redis?)
# =============================================================================
#
# - Saat kita membuat aplikasi, tidak langsung wajib menggunakan Redis.
# - Redis menggunakan memory sebagai media penyimpanan utama, otomatis harga
#   memory lebih mahal dibandingkan disk.
# - Untuk menggunakan Redis, kita perlu lihat kasusnya secara detail.
#
# =============================================================================
# 1. Ketika Database Utama Lambat
# =============================================================================
#
#     User --(Request)--> [ Application ] <--(CRUD)--> (( PostgreSQL ))
#                               ^
#                               | (Cache)
#                               v
#                           (( Redis ))
#
# Gunakan Redis sebagai layer cache untuk mengurangi beban query berulang
# ke database utama (misalnya PostgreSQL / MySQL).
#
# =============================================================================
# 2. Ketika Aplikasi Lain (Third Party) Lambat
# =============================================================================
#
#     User --(Request)--> [ Application ] <--(Integration)--> [ Third Party Application ]
#                               ^
#                               | (Cache)
#                               v
#                           (( Redis ))
#
# Simpan response dari integrasi layanan pihak ketiga di Redis agar request
# berikutnya bisa dilayani dengan cepat tanpa selalu memanggil third party.
#
# =============================================================================
# 3. Membuat Delayed Job
# =============================================================================
#
#                         +-----------------------------------+
#                         |            Application            |
#     User --(Request)--> | [ Business Logic ]  [ Scheduler ] |
#                         +---------|-----------------^-------+
#                                   |                 |
#                               (Put Job)       (Execute Job)
#                                   |                 |
#                                   v                 |
#                               (( Redis )) ----------+
#
# Business Logic menyimpan antrian/delayed job ke Redis, lalu Scheduler
# mengambil dan mengeksekusi job tersebut secara asynchronous.
#
# =============================================================================
# Contoh Koneksi Awal ke Redis
# =============================================================================

# Menjalankan Redis server
redis-server
redis-server config/redis.conf

# Masuk ke Redis CLI
redis-cli -h localhost -p 6379
