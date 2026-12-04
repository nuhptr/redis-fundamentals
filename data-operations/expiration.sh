# =============================================================================
# Expiration
# =============================================================================
#
# - Secara default saat kita menyimpan data ke Redis, Redis akan menyimpannya
#   secara permanen sampai kita menghapusnya.
# - Kadang kita mendapatkan kasus ingin menghapus data di Redis secara
#   otomatis dalam waktu tertentu.
# - Misal kita menyimpan data cache di Redis selama 10 menit, setelah 10 menit
#   kita akan query ulang ke database untuk mendapatkan data terbaru.
# - Hal ini bisa dilakukan di Redis: Redis memiliki fitur expiration secara
#   otomatis pada data yang kita simpan di Redis.
#
# =============================================================================
# Contoh Perintah Redis CLI
# =============================================================================

# Memberi waktu kadaluarsa (dalam detik) pada key yang sudah ada
set cache:user:1 "Adi"
expire cache:user:1 10

# Menyimpan key sekaligus mengatur expiration (dalam detik)
setex cache:session:1 10 "Hello"

# Mengecek sisa waktu hidup key (Time To Live dalam detik)
# -2 = key tidak ada / sudah expired, -1 = key tidak memiliki expiration
ttl cache:session:1
