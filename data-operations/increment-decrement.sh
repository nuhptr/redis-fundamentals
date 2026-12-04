# =============================================================================
# Increment & Decrement
# =============================================================================
#
# - Operasi Increment & Decrement sekilas sangat mudah dilakukan, hanya
#   tinggal mengupdate data yang di Redis dengan data baru (data lama + 1).
# - Namun jika operasi dilakukan secara paralel dan dalam waktu yang sangat
#   cepat, hal ini bisa memungkinkan race condition.
# - Untungnya Redis memiliki operasi atomik untuk melakukan increment dan
#   decrement.
#
# =============================================================================
# Operasi Increment & Decrement
# =============================================================================
#
# | Operasi                | Keterangan                                           |
# |------------------------|------------------------------------------------------|
# | incr key               | Increment the integer value of a key by one          |
# | decr key               | Decrement the integer value of a key by one          |
# | incrby key increment   | Increment the integer value of a key by given amount |
# | decrby key decrement   | Decrement the integer value of a key by given number |
#
# =============================================================================
# Contoh Perintah Redis CLI
# =============================================================================

# Naikkan / turunkan nilai integer sebesar 1
incr counter
decr counter
get counter

# Naikkan / turunkan nilai integer sebesar angka tertentu
incrby counter 10
decrby counter 5
get counter
