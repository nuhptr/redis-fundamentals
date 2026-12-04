# =============================================================================
# Eviction Config (Memory Management)
# =============================================================================
#
# Konfigurasi di file redis.conf:
#
#   # In short... if you have replicas attached it is suggested that you set
#   # a lower limit for maxmemory so that there is some free RAM on the system
#   # for replica output buffers (but this is not needed if the policy is
#   # 'noeviction').
#   #
#   maxmemory 10mb
#
#   # Note: with any of the above policies, when there are no suitable keys
#   # for eviction, Redis will return an error on write operations that require
#   # more memory. These are usually commands that create new keys, add data
#   # or modify existing keys. A few examples are: SET, INCR, HSET, LPUSH,
#   # SUNIONSTORE, SORT (due to the STORE argument), and EXEC (if the
#   # transaction includes any command that requires memory).
#   #
#   maxmemory-policy noeviction
#
# =============================================================================
# Contoh Perintah Redis CLI terkait Eviction & Maxmemory
# =============================================================================

# Melihat konfigurasi batas memori dan kebijakan eviction saat ini
config get maxmemory
config get maxmemory-policy

# Contoh mengubah maxmemory-policy secara runtime (misal allkeys-lru)
# config set maxmemory-policy allkeys-lru
