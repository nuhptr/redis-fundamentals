# =============================================================================
# Apa Itu In-Memory Database?
# =============================================================================
#
# - Redis menyimpan datanya di memory, namun kita bisa memintanya untuk
#   menyimpan datanya secara regular permanen di disk.
# - Data di disk hanya dijadikan backup ketika Redis berjalan ulang; selama
#   Redis berjalan, Redis hanya akan melakukan manipulasi data ke memory.
#
# =============================================================================
# Arsitektur In-Memory Database
# =============================================================================
#
#                              +---------------------+
#                              | Memory              |
#     [ Redis ] --(CRUD)-----> |   (( Database ))    |
#         |                    +---------------------+
#         |
#     (Backup)
#         |
#         v
#     +-------------------+
#     | Disk              |
#     |   [ Dump (.rdb) ] |
#     +-------------------+
#
# =============================================================================
# Contoh Perintah Terkait Memory & Snapshot
# =============================================================================

# Melihat informasi penggunaan memory Redis
info memory

# Memicu backup snapshot (dump.rdb) ke disk secara asynchronous
bgsave

# Melihat konfigurasi penyimpanan (save) ke disk
config get save
