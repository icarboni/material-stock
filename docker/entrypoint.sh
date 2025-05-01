#!/bin/sh

if [ -n "$MIGRATE_DB" ]; then
    echo "Running migrations"
    npm run prisma:migrate:prod
else
  echo "Skipping migrations. MIGRATE_DB not set"
fi

npm run build

echo "Starting server"
npm run start