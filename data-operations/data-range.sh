# =============================================================================
# Operasi Range Data String
# =============================================================================
#
# | Operasi                   | Keterangan                                    |
# |---------------------------|-----------------------------------------------|
# | setrange key offset value | mengubah value dari offset yang ditentukan    |
# | getrange key start end    | mengambil value dari range yang ditentukan    |
#
# =============================================================================
# Contoh Perintah Redis CLI
# =============================================================================

set test "Hello World"
get test

# Mengubah value mulai dari offset ke-6
setrange test 6 "Redis"
get test

# Mengambil sebagian value dari index 0 sampai 4
getrange test 0 4
