# =============================================================================
# Apa Itu Key-Value Database?
# =============================================================================
#
# - Redis adalah sistem basis data berbasis key-value.
# - Paradigma key-value adalah paradigma dimana data disimpan dalam bentuk
#   pair (key-value).
# - Key mirip dengan primary key dari data, sedangkan value adalah isi dari
#   datanya.
#
# =============================================================================
# Contoh Struktur Key-Value Database
# =============================================================================
#
#   +------+-------------------+
#   | Key  | Value             |
#   +------+-------------------+
#   | K1   | AAA,BBB,CCC       |
#   | K2   | AAA,BBB           |
#   | K3   | AAA,DDD           |
#   | K4   | AAA,2,01/01/2015  |
#   | K5   | 3,ZZZ,5623        |
#   +------+-------------------+
#
# =============================================================================
# Contoh Penggunaan Key-Value di Redis CLI
# =============================================================================

set K1 "AAA,BBB,CCC"
set K2 "AAA,BBB"
set K3 "AAA,DDD"
set K4 "AAA,2,01/01/2015"
set K5 "3,ZZZ,5623"

get K1
get K4
