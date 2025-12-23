#!/bin/bash
# Migration runner script

echo "🔄 Running database migrations..."

# Get database credentials from environment
DB_USER=${POSTGRES_USER:-oms_user}
DB_NAME=${POSTGRES_DB:-oms_database}

# Run all migration files in order
for migration in /migrations/*.sql; do
  echo "📄 Running: $(basename $migration)"
  psql -U "$DB_USER" -d "$DB_NAME" -f "$migration"
  
  if [ $? -eq 0 ]; then
    echo "✅ Success: $(basename $migration)"
  else
    echo "❌ Failed: $(basename $migration)"
    exit 1
  fi
done

echo "✅ All migrations completed successfully!"

