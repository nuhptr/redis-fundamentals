# =============================================================================
# Operasi Server Information (Client Connection)
# =============================================================================
#
# | Operasi              | Keterangan                                         |
# |----------------------|----------------------------------------------------|
# | client list          | Get the list of client connections                 |
# | client id            | Returns the client ID for the current connection   |
# | client kill ip:port  | Kill the connection of a client                    |
#
# =============================================================================
# Contoh Perintah Redis CLI
# =============================================================================

# Melihat daftar semua koneksi client yang terhubung ke Redis
client list

# Mendapatkan ID client untuk koneksi saat ini
client id

# Memutus koneksi client tertentu berdasarkan ip:port
client kill 127.0.0.1:54321
