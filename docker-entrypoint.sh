#!/bin/sh
set -e

# Cache konfigurasi, route, dan view untuk performa production
php artisan config:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Jalankan migrasi ke database Supabase
php artisan migrate --force

# Jalankan server Laravel pada port yang diberikan Render
exec php artisan serve --host=0.0.0.0 --port="${PORT:-10000}"
