# Stage 1: Build aset frontend (Vite + React + Tailwind v4)
FROM node:22-alpine AS frontend
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

# Stage 2: Runtime Laravel (PHP 8.4 + PostgreSQL untuk Supabase)
FROM php:8.4-cli

# Install ekstensi PHP yang dibutuhkan Laravel & Supabase (PostgreSQL)
RUN apt-get update && apt-get install -y \
    git unzip libpq-dev libzip-dev libonig-dev libxml2-dev \
    && docker-php-ext-install pdo pdo_pgsql pgsql mbstring bcmath zip xml \
    && rm -rf /var/lib/apt/lists/*

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /var/www/html

# Salin source code & hasil build Vite
COPY . .
COPY --from=frontend /app/public/build ./public/build

# Install dependency PHP (production)
RUN composer install --no-dev --optimize-autoloader --no-interaction --no-progress

# Pastikan direktori writable Laravel tersedia & punya izin tulis
RUN mkdir -p storage/framework/cache/data storage/framework/sessions storage/framework/views storage/logs bootstrap/cache \
    && chmod -R 775 storage bootstrap/cache

# Salin script startup (pastikan line ending LF)
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh
RUN sed -i 's/\r$//' /usr/local/bin/docker-entrypoint.sh && chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 10000
ENTRYPOINT ["docker-entrypoint.sh"]
