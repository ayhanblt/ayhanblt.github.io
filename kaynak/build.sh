#!/bin/sh
# Siteyi yeniden üretir. Depo kökünden çalıştır: sh kaynak/build.sh
set -e
cd "$(dirname "$0")"
python3 build.py ..
python3 sitepages.py ..
echo "Site güncellendi."
