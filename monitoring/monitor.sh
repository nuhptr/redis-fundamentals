# =============================================================================
# Operasi Monitor
# =============================================================================
#
# | Operasi | Keterangan                                                    |
# |---------|---------------------------------------------------------------|
# | monitor | Listen for all requests received by the server in real time   |
#
# =============================================================================
# Contoh Perintah Redis CLI
# =============================================================================

# Mendengarkan semua command/request yang masuk ke Redis server secara real-time
# (Catatan: hanya disarankan untuk debugging, dapat menurunkan throughput di production)
monitor
