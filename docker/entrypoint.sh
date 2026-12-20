#!/bin/sh
set -eu

PORT="${PORT:-10000}"

case "$PORT" in
    ''|*[!0-9]*)
        echo "PORT must be a positive numeric value." >&2
        exit 1
        ;;
esac

if [ "$PORT" -lt 1 ]; then
    echo "PORT must be a positive numeric value." >&2
    exit 1
fi

sed "s/__PORT__/${PORT}/g" \
    /etc/apache2/ports.conf.template \
    > /etc/apache2/ports.conf
sed "s/__PORT__/${PORT}/g" \
    /etc/apache2/sites-available/000-default.conf.template \
    > /etc/apache2/sites-available/000-default.conf

php artisan config:cache

exec "$@"
