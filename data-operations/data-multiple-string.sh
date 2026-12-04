# =============================================================================
# Operasi Multiple Data String
# =============================================================================
#
# | Operasi                        | Keterangan                               |
# |--------------------------------|------------------------------------------|
# | mget key [key ...]             | Get the values of all the given keys     |
# | mset key value [key value ...] | Set multiple keys to multiple values     |
#
# =============================================================================
# Contoh Perintah Redis CLI
# =============================================================================

# Set multiple keys ke multiple values sekaligus
mset key1 "Hello" key2 "World" key3 "Redis"

# Ambil value dari beberapa key sekaligus
mget key1 key2 key3
