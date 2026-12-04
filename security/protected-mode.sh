# =============================================================================
# Network Configuration & Protected Mode
# =============================================================================
#
# Konfigurasi di file redis.conf:
#
#   # IF YOU ARE SURE YOU WANT YOUR INSTANCE TO LISTEN TO ALL THE INTERFACES
#   # COMMENT OUT THE FOLLOWING LINE.
#   #
#   # You will also need to set a password unless you explicitly disable
#   # protected mode.
#   # ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
#   # bind 127.0.0.1 -::1
#   bind 192.168.68.153
#
#   # By default protected mode is enabled. You should disable it only if
#   # you are sure you want clients from other hosts to connect to Redis
#   # even if no authentication is configured.
#   protected-mode yes
#
# =============================================================================
# Contoh Perintah Redis CLI & Shell
# =============================================================================

# Menjalankan Redis dengan konfigurasi custom
redis-server config/redis.conf

# Koneksi ke host IP tertentu
redis-cli -h 192.168.68.153 -p 6379

# Mengecek konfigurasi bind & protected-mode saat ini
config get bind
config get protected-mode
