FROM php:8.3-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        git \
        libcurl4-openssl-dev \
        libicu-dev \
        libonig-dev \
        libzip-dev \
        unzip \
    && docker-php-ext-install -j"$(nproc)" \
        bcmath \
        curl \
        intl \
        mbstring \
        opcache \
        pdo_mysql \
        zip \
    && a2enmod headers rewrite \
    && printf '%s\n' \
        'StartServers 1' \
        'MinSpareServers 1' \
        'MaxSpareServers 3' \
        'MaxRequestWorkers 5' \
        'MaxConnectionsPerChild 500' \
        > /etc/apache2/mods-available/mpm_prefork.conf \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

WORKDIR /var/www/html

COPY . .
COPY certs/ca.pem /var/www/html/certs/ca.pem
COPY docker/apache-ports.conf.template /etc/apache2/ports.conf.template
COPY docker/apache-vhost.conf.template /etc/apache2/sites-available/000-default.conf.template
COPY docker/php-production.ini /usr/local/etc/php/conf.d/zz-production.ini
COPY docker/entrypoint.sh /usr/local/bin/picklecourt-entrypoint

RUN composer install \
        --no-dev \
        --no-interaction \
        --prefer-dist \
        --optimize-autoloader \
        --no-progress \
    && mkdir -p \
        storage/framework/cache/data \
        storage/framework/sessions \
        storage/framework/testing \
        storage/framework/views \
        storage/logs \
        bootstrap/cache \
    && chown -R www-data:www-data storage bootstrap/cache \
    && chmod -R ug+rwX storage bootstrap/cache \
    && chmod 755 /usr/local/bin/picklecourt-entrypoint

ENV PORT=10000 \
    CACHE_STORE=file \
    SESSION_DRIVER=file \
    SESSION_SECURE_COOKIE=true \
    QUEUE_CONNECTION=sync \
    LOG_CHANNEL=stderr \
    LOG_LEVEL=info

EXPOSE 10000

ENTRYPOINT ["/usr/local/bin/picklecourt-entrypoint"]
CMD ["apache2-foreground"]
