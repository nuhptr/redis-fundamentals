# =============================================================================
# Operasi Transaction
# =============================================================================
#
# | Operasi | Keterangan                                     |
# |---------|------------------------------------------------|
# | multi   | Mark the start of a transaction block          |
# | exec    | Execute all commands issued after MULTI        |
# | discard | Discard all commands issued after MULTI        |
#
# =============================================================================
# Contoh Perintah Redis CLI
# =============================================================================

# Menjalankan transaksi (commit)
multi
set account:1 "1000"
set account:2 "2000"
exec

# Membatalkan transaksi (rollback / discard)
multi
set account:1 "9999"
discard
