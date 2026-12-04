# =============================================================================
# Security (ACL - Access Control List)
# =============================================================================
#
# Konfigurasi di file redis.conf:
#
#   # For more information about ACL configuration please refer to
#   # the Redis web site at https://redis.io/topics/acl
#
#   user default on +@connection
#   user eko on +@all ~* >rahasia
#
# Keterangan:
# - user default on +@connection   -> user default hanya diizinkan koneksi (auth, ping, dll)
# - user eko on +@all ~* >rahasia  -> user "eko" aktif (on), akses semua perintah (+@all),
#                                     semua pattern key (~*), dengan password "rahasia"
#
# =============================================================================
# Contoh Perintah Redis CLI terkait ACL
# =============================================================================

# Melihat daftar user ACL yang terdaftar
acl list

# Melihat user yang sedang aktif digunakan saat ini
acl whoami
