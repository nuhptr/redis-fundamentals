# =============================================================================
# Authentication
# =============================================================================
#
# | Operasi                     | Keterangan                                            |
# |-----------------------------|-------------------------------------------------------|
# | auth <username> <password>  | melakukan autentikasi menggunakan username & password |
#
# =============================================================================
# Contoh Perintah Redis CLI
# =============================================================================

# Autentikasi menggunakan username dan password (sesuai ACL di redis.conf)
auth eko rahasia

# Verifikasi koneksi setelah autentikasi
ping
