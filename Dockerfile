FROM php:8.2-fpm

# Install system packages and PHP extensions
RUN apt-get update && apt-get install -y \
    git \
    curl \
    zip \
    unzip \
    nodejs \
    npm \
    libpng-dev \
    libonig-dev \
    libxml2-dev \
    libzip-dev \
    libjpeg-dev \
    libfreetype6-dev \
    libpq-dev \
    sqlite3 \
    libsqlite3-dev \
    && docker-php-ext-configure gd --with-freetype --with-jpeg \
    && docker-php-ext-install \
        pdo \
        pdo_mysql \
        pdo_pgsql \
        pgsql \
        mbstring \
        exif \
        pcntl \
        bcmath \
        gd \
        zip \
    && rm -rf /var/lib/apt/lists/*

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

WORKDIR /app

# Copy files
COPY . .

# Install PHP dependencies
RUN composer install --no-dev --optimize-autoloader

# Install frontend dependencies and build assets
RUN npm install && npm run build

# Prepare Laravel
RUN mkdir -p storage/logs \
    storage/framework/cache \
    storage/framework/sessions \
    storage/framework/views \
    bootstrap/cache \
    database

RUN touch storage/logs/laravel.log

# Fix permissions
RUN chmod -R 777 storage bootstrap/cache database

# Create SQLite database if using SQLite
RUN touch database/database.sqlite

# Cache configs for production
RUN php artisan config:cache || true
RUN php artisan route:cache || true
RUN php artisan view:cache || true

EXPOSE 7860

# CMD php artisan migrate --force && php artisan serve --host=0.0.0.0 --port=${PORT:-7860}
# CMD tail -f storage/logs/laravel.log & php artisan serve --host=0.0.0.0 --port=${PORT:-7860}
CMD php artisan optimize:clear && tail -f storage/logs/laravel.log & php artisan serve --host=0.0.0.0 --port=${PORT:-7860}