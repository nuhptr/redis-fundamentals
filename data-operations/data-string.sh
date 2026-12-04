# =============================================================================
# Operasi Data String
# =============================================================================
#
# | Operasi           | Keterangan                               |
# |-------------------|------------------------------------------|
# | set key value     | mengubah string value dari key           |
# | get key           | mendapatkan value menggunakan key        |
# | exists key        | mengecek apakah key memiliki value       |
# | del key [key ...] | menghapus menggunakan key                |
# | append key value  | menambah data value ke key               |
# | keys pattern      | mencari key menggunakan patterns         |
#
# =============================================================================
# Contoh Perintah Redis CLI
# =============================================================================

# Mengubah / menyimpan string value dari key
set test "Hello World"

# Mendapatkan value menggunakan key
get test

# Mengecek apakah key memiliki value (1 = ada, 0 = tidak ada)
exists test

# Menambah data value ke key yang sudah ada
append test " add more hello world"
get test

# Mencari key menggunakan pattern
keys *
keys test*

# Menghapus satu atau beberapa key
del test
get test
