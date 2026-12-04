# =============================================================================
# Persistence Config (RDB Snapshot)
# =============================================================================
#
# Konfigurasi di file redis.conf:
#
#   # Unless specified otherwise, by default Redis will save the DB:
#   #   * After 3600 seconds (an hour) if at least 1 change was performed
#   #   * After 300 seconds (5 minutes) if at least 100 changes were performed
#   #   * After 60 seconds if at least 10000 changes were performed
#   #
#   # You can set these explicitly by uncommenting the following line.
#   #
#   save 3600 1 300 100 60 10000
#
# =============================================================================
# Contoh Perintah Redis CLI terkait Persistence
# =============================================================================

# Melihat konfigurasi aturan save (RDB snapshot)
config get save

# Menyimpan snapshot ke disk secara manual (blocking)
save

# Menyimpan snapshot ke disk di background (non-blocking, direkomendasikan)
bgsave

# Melihat timestamp terakhir kali DB berhasil disimpan ke disk
lastsave
