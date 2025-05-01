#!/bin/sh

if [ -n "$MIGRATE_DB" ]; then
    echo "Running migrations"
    npm run prisma:migrate:prod
else
  echo "Skipping migrations. MIGRATE_DB not set"
fi

node --run build

echo "Starting server"
node --run start