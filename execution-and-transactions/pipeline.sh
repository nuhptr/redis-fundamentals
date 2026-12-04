# =============================================================================
# Pipeline
# =============================================================================
#
# - Perintah yang dikirim dari client ke server Redis menggunakan
#   Request/Response protocol.
# - Artinya tiap request yang dikirim ke server Redis, maka Redis akan
#   membalasnya secara langsung.
# - Kadang ada kebutuhan kita mengirim data ke Redis dalam jumlah besar,
#   misal ketika ada kasus memindahkan data dari database MySQL ke Redis.
# - Jika kita mengirim satu per satu datanya, maka akan butuh waktu lama
#   untuk selesai.
# - Redis mendukung operasi bulk via pipeline, dimana kita bisa mengirim
#   beberapa perintah sekaligus dalam satu request.
# - Namun perlu diketahui, server Redis tidak akan membalas tiap perintah
#   yang dikirim via pipeline.
#
# =============================================================================
# Contoh Perintah Shell (Bulk Insert dengan Pipeline)
# =============================================================================

# Format umum:
# redis-cli -h <host> -p <port> -n <database> --pipe < <input-file>

# Contoh menggunakan input-file.txt di root repository:
redis-cli -h localhost -p 6379 -n 0 --pipe < input-file.txt
