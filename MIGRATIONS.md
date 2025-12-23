# Database Migrations Guide

## 📁 Migration Files

Migrations are stored in the `migrations/` folder and follow this naming convention:
```
001_create_users_table.sql
002_add_roles_table.sql
003_add_user_roles.sql
```

The number prefix ensures they run in order.

---

## 🚀 Running Migrations

### **Quick Command** (Recommended)
```bash
docker exec -i oms-postgres psql -U oms_user -d oms_database < migrations/001_create_users_table.sql
```

### **Run All Migrations**
```bash
# Copy migrations folder to container
docker cp migrations oms-postgres:/migrations

# Make script executable
docker exec oms-postgres chmod +x /migrations/run-migrations.sh

# Run all migrations
docker exec oms-postgres /migrations/run-migrations.sh
```

### **Interactive Mode**
```bash
# 1. Connect to database
docker exec -it oms-postgres psql -U oms_user -d oms_database

# 2. Inside psql, run commands:
\dt                    # List tables
\d users              # Describe users table
\i /path/to/file.sql  # Run SQL file

# 3. Exit
\q
```

---

## 📝 Creating New Migrations

### **Step 1: Create New SQL File**
```bash
# Create next migration file
touch migrations/002_add_products_table.sql
```

### **Step 2: Write SQL**
```sql
-- Migration: Add products table
-- Created: 2025-12-23

CREATE TABLE IF NOT EXISTS products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### **Step 3: Run It**
```bash
docker exec -i oms-postgres psql -U oms_user -d oms_database < migrations/002_add_products_table.sql
```

---

## 🔄 Migration Best Practices

### ✅ DO
- Use `IF NOT EXISTS` to make migrations idempotent
- Number migrations sequentially (001, 002, 003)
- Add comments explaining what the migration does
- Test migrations on development first
- Use transactions for complex migrations

### ❌ DON'T
- Modify existing migration files (create new ones)
- Delete migration files
- Run migrations directly on production without testing

---

## 🛠️ Useful PostgreSQL Commands

```bash
# List all tables
docker exec oms-postgres psql -U oms_user -d oms_database -c '\dt'

# View users table structure
docker exec oms-postgres psql -U oms_user -d oms_database -c '\d users'

# Count users
docker exec oms-postgres psql -U oms_user -d oms_database -c 'SELECT COUNT(*) FROM users;'

# View all users
docker exec oms-postgres psql -U oms_user -d oms_database -c 'SELECT * FROM users;'

# Drop table (careful!)
docker exec oms-postgres psql -U oms_user -d oms_database -c 'DROP TABLE users;'

# Reset database (nuclear option)
docker compose down -v
docker compose up -d
# Then run migrations again
```

---

## 🔧 Advanced: Automatic Migrations on Container Start

### **Option 1: Using Docker Entrypoint**

Update `docker-compose.yml`:
```yaml
db:
  image: postgres:17
  volumes:
    - postgres_data:/var/lib/postgresql/data
    - ./migrations:/docker-entrypoint-initdb.d  # Auto-run on first start
```

⚠️ **Note**: Only runs on **first container start** (when database is empty)

### **Option 2: Using Node.js Migration Script**

Create `src/migrate.js`:
```javascript
const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

async function runMigrations() {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  const migrationsDir = path.join(__dirname, '../migrations');
  const files = fs.readdirSync(migrationsDir)
    .filter(f => f.endsWith('.sql'))
    .sort();

  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    console.log(`Running: ${file}`);
    await pool.query(sql);
  }

  await pool.end();
  console.log('✅ Migrations complete!');
}

runMigrations().catch(console.error);
```

Run before starting server:
```json
{
  "scripts": {
    "migrate": "node src/migrate.js",
    "start": "npm run migrate && node src/index.js"
  }
}
```

---

## 🎯 Quick Reference

| Task | Command |
|------|---------|
| Run single migration | `docker exec -i oms-postgres psql -U oms_user -d oms_database < migrations/001_file.sql` |
| List tables | `docker exec oms-postgres psql -U oms_user -d oms_database -c '\dt'` |
| Connect interactively | `docker exec -it oms-postgres psql -U oms_user -d oms_database` |
| View table structure | `docker exec oms-postgres psql -U oms_user -d oms_database -c '\d users'` |
| Reset everything | `docker compose down -v && docker compose up -d` |

---

## 🆘 Troubleshooting

### Error: "relation does not exist"
```bash
# Run the migration
docker exec -i oms-postgres psql -U oms_user -d oms_database < migrations/001_create_users_table.sql
```

### Error: "role does not exist"
```bash
# Check your .env file for correct credentials
cat .env | grep POSTGRES
```

### Error: "database does not exist"
```bash
# List databases
docker exec oms-postgres psql -U oms_user -c '\l'

# Create database if missing
docker exec oms-postgres psql -U oms_user -c 'CREATE DATABASE oms_database;'
```

### Start Fresh
```bash
# Delete everything including data
docker compose down -v

# Rebuild and restart
docker compose up --build -d

# Run migrations
docker exec -i oms-postgres psql -U oms_user -d oms_database < migrations/001_create_users_table.sql
```

