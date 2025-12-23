# Quick Reference Guide

## ✅ Your Issues Are Fixed!

### Problem 1: Route Not Found ❌ → ✅ Fixed
- **Issue**: The container didn't have the new `users` folder/files
- **Solution**: Rebuilt the image with `docker compose up --build`

### Problem 2: No Auto-Reload ❌ → ✅ Fixed  
- **Changes Made**:
  - Added volume mounts in `docker-compose.yml` to sync local code with container
  - Changed Dockerfile to use `nodemon` instead of `node`
  - Now when you save files, the app automatically restarts!

---

## 🚀 Working Endpoints

### Get All Users
```bash
curl http://localhost:3000/api/users
```

### Create User
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"username":"john","email":"john@example.com","password":"secret"}'
```

---

## 🔄 Auto-Reload Feature

**Now when you save any file in `src/`, the app automatically restarts!**

Watch the logs:
```bash
docker compose logs -f oms-backend
```

You'll see:
```
[nodemon] restarting due to changes...
[nodemon] starting `node src/index.js`
🚀 OMS Backend server running on port 3000
```

---

## 🛠️ Common Commands

### Start Everything
```bash
docker compose up -d
```

### Stop Everything
```bash
docker compose down
```

### Rebuild After Changing Dockerfile or package.json
```bash
docker compose up --build -d
```

### View Logs
```bash
# All logs
docker compose logs -f

# Just backend
docker compose logs -f oms-backend

# Just database
docker compose logs -f db
```

### Check What's Running
```bash
docker compose ps
```

### Access Database
```bash
docker exec -it oms-postgres psql -U oms_user -d oms_database
```

### Restart Just the Backend
```bash
docker compose restart oms-backend
```

---

## 📦 What Changed in Your Docker Setup

### docker-compose.yml
```yaml
volumes:
  - ./src:/app/src          # Syncs your local src/ folder with container
  - /app/node_modules       # Keeps node_modules separate
```

### Dockerfile
```dockerfile
RUN npm install              # Installs ALL deps (including nodemon)
CMD ["npm", "run", "dev"]   # Uses nodemon for auto-reload
```

---

## 🗄️ Database Info

**Credentials** (from your .env):
- User: `oms_user`
- Password: `oms_password`
- Database: `oms_database`
- Host: `localhost` (from your machine) or `db` (from containers)
- Port: `5435` (from your machine) or `5432` (inside container)

**Users Table** (already created with sample data):
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🎯 Next Steps

1. **Save any file** in `src/` and watch it auto-reload ✨
2. **Test the endpoints** with curl or Postman
3. **Add more features** - the layered architecture makes it easy!

---

## ⚠️ Important Notes

- **Auto-reload only works for files in `src/`** - Changes to Dockerfile or package.json require rebuild
- **Database data persists** even after `docker compose down` (stored in volume)
- **To wipe database**: `docker compose down -v` (⚠️ deletes all data!)
- **Passwords are in plain text** - Hash them with bcrypt for production!

---

## 🆘 Troubleshooting

### Route still not found?
```bash
docker compose restart oms-backend
```

### Database connection error?
```bash
# Check if database is running
docker compose ps

# View database logs
docker compose logs db
```

### Port already in use?
```bash
# Find what's using port 3000
lsof -i :3000

# Kill it or change PORT in .env
```

### Need fresh start?
```bash
docker compose down
docker compose up --build -d
```

