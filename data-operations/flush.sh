# =============================================================================
# Operasi Flush
# =============================================================================
#
# | Operasi  | Keterangan                                   |
# |----------|----------------------------------------------|
# | flushdb  | Remove all keys from the current database    |
# | flushall | Remove all keys from all databases           |
#
# =============================================================================
# Contoh Perintah Redis CLI
# =============================================================================

# Menghapus semua key di database yang sedang aktif saat ini
flushdb

# Menghapus semua key di seluruh database Redis (hati-hati di production!)
flushall
