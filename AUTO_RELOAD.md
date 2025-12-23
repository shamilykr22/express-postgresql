# Auto-Reload Mechanism Explained

## 🔄 How Auto-Reload Works

When you save a file in `src/`, your application automatically restarts. Here's how:

```
Your Mac (Host)          Docker Container
┌─────────────┐         ┌─────────────────┐
│  src/       │◄──────► │  /app/src/      │
│  ├─ index.js│  SYNC   │  ├─ index.js    │
│  └─ users/  │         │  └─ users/      │
└─────────────┘         └─────────────────┘
      │                          │
      │ File saved               │ File detected
      │                          │
      ▼                          ▼
  You edit code          [nodemon watching]
                                 │
                                 ▼
                         Server restarts! 🔄
```

---

## 🛠️ The Three Components

### **1. Volume Mount** (docker-compose.yml)
```yaml
volumes:
  - ./src:/app/src          # Two-way sync
  - /app/node_modules       # Protection
```

**What it does**:
- Links your local `src/` folder to container's `/app/src/`
- Any change on your Mac → instantly visible in container
- Like having a "portal" between two folders

**Example**:
```bash
# On your Mac
echo "console.log('test')" >> src/index.js

# Inside container (instantly)
# The file /app/src/index.js now has the new line
```

### **2. Nodemon** (package.json)
```json
{
  "scripts": {
    "dev": "nodemon src/index.js"
  },
  "devDependencies": {
    "nodemon": "^3.0.2"
  }
}
```

**What it does**:
- Watches files for changes
- Automatically restarts Node.js when files change
- Like having a robot that constantly checks "Did anything change?"

**Nodemon Config** (default behavior):
- Watches: `**/*.*` (all files)
- Extensions: `.js, .mjs, .json, .cjs`
- Ignores: `node_modules/`, `.git/`

### **3. CMD in Dockerfile**
```dockerfile
CMD ["npm", "run", "dev"]
```

**What it does**:
- Starts nodemon instead of plain Node.js
- `npm run dev` → runs `nodemon src/index.js`

---

## 📊 Step-by-Step Flow

### **What Happens When You Save a File**

```
1. You save src/users/users.service.js
   ↓
2. Volume mount syncs file to container
   (/Users/shamily/Sandbox/node/express/src → /app/src)
   ↓
3. Nodemon detects file change
   [nodemon] restarting due to changes...
   ↓
4. Nodemon kills the running Node.js process
   ↓
5. Nodemon starts a new Node.js process
   [nodemon] starting `node src/index.js`
   ↓
6. Your app starts fresh with new code
   🚀 OMS Backend server running on port 3000
```

**Time**: Usually takes **1-3 seconds**

---

## 🔍 Watching the Magic Happen

### **Terminal 1: Watch the logs**
```bash
docker compose logs -f oms-backend
```

### **Terminal 2: Make a change**
```bash
# Add a console.log to any file
echo "console.log('🎉 Auto-reload works!');" >> src/index.js
```

### **Terminal 1 Output:**
```
[nodemon] restarting due to changes...
[nodemon] starting `node src/index.js`
🚀 OMS Backend server running on port 3000
🎉 Auto-reload works!
📍 Health check: http://localhost:3000/health
```

---

## ⚙️ Customizing Nodemon

Create `nodemon.json` in project root:

```json
{
  "watch": ["src"],
  "ext": "js,json,yaml",
  "ignore": ["src/**/*.test.js", "src/logs/*"],
  "delay": "1000",
  "verbose": true,
  "env": {
    "NODE_ENV": "development"
  }
}
```

**Options explained**:
- `watch`: Only watch specific folders
- `ext`: File extensions to watch
- `ignore`: Files/folders to ignore
- `delay`: Wait time before restart (ms)
- `verbose`: Show detailed logs

---

## 🎯 What Gets Auto-Reloaded vs. What Doesn't

### ✅ **Auto-Reloads** (No rebuild needed)
- Any file in `src/` folder
- `.js` files
- `.json` config files (if watched)
- `.env` file (if you restart manually)

### ❌ **Requires Rebuild** (`docker compose up --build`)
- `package.json` (new dependencies)
- `Dockerfile` changes
- Files outside `src/` (unless you mount them)
- `node_modules/` changes

---

## 🔧 Advanced Volume Mounting

### **Mount Multiple Folders**
```yaml
volumes:
  - ./src:/app/src              # Source code
  - ./config:/app/config        # Config files
  - ./public:/app/public        # Static files
  - /app/node_modules           # Protect node_modules
```

### **Read-Only Mount** (Security)
```yaml
volumes:
  - ./src:/app/src:ro          # Read-only
```

### **Mount Single File**
```yaml
volumes:
  - ./.env:/app/.env           # Just .env file
```

---

## 🆘 Troubleshooting Auto-Reload

### **Problem: Changes not detected**

**Solution 1: Check volume mount**
```bash
# View container's src/ folder
docker exec oms-backend ls -la /app/src

# Should match your local src/
ls -la src/
```

**Solution 2: Restart container**
```bash
docker compose restart oms-backend
```

**Solution 3: Check nodemon is running**
```bash
docker compose logs oms-backend | grep nodemon
# Should see: [nodemon] 3.1.11
```

---

### **Problem: Too many restarts**

**Solution: Add delay**
```json
// nodemon.json
{
  "delay": "2000"  // Wait 2 seconds before restart
}
```

---

### **Problem: Changes to .env not reflected**

**Reason**: `.env` is loaded once at startup

**Solution: Force restart**
```bash
docker compose restart oms-backend
```

Or mount `.env`:
```yaml
volumes:
  - ./src:/app/src
  - ./.env:/app/.env
```

---

### **Problem: "Permission denied" errors**

**Solution: Fix file permissions**
```bash
# On Mac
chmod -R 755 src/
```

---

## 📈 Performance Tips

### **1. Limit what nodemon watches**
```json
{
  "watch": ["src"],           // Only watch src/
  "ignore": ["src/**/*.log"]  // Ignore log files
}
```

### **2. Use polling (if on network drive)**
```json
{
  "legacyWatch": true,
  "polling": true
}
```

### **3. Increase delay for slower machines**
```json
{
  "delay": "3000"  // Wait 3 seconds
}
```

---

## 🎓 Understanding Volume Types

### **1. Bind Mount** (What we use)
```yaml
- ./src:/app/src
```
- Links host folder to container folder
- Two-way sync
- Changes persist on host

### **2. Named Volume**
```yaml
- postgres_data:/var/lib/postgresql/data
```
- Managed by Docker
- Data persists across container recreations
- Used for databases

### **3. Anonymous Volume**
```yaml
- /app/node_modules
```
- Created automatically
- Protects container's folder from being overwritten

---

## 🚀 Quick Commands Reference

```bash
# View what's mounted
docker inspect oms-backend | grep -A 10 Mounts

# Watch logs with nodemon output
docker compose logs -f oms-backend

# Force restart (picks up .env changes)
docker compose restart oms-backend

# Rebuild everything
docker compose up --build -d

# Test file sync
docker exec oms-backend cat /app/src/index.js
```

---

## 💡 Pro Tips

1. **Keep logs open** in a separate terminal to see restarts
   ```bash
   docker compose logs -f oms-backend
   ```

2. **Use nodemon's manual restart**
   ```bash
   docker attach oms-backend
   # Type: rs + Enter to restart
   # Ctrl+P, Ctrl+Q to detach
   ```

3. **Add debug logging**
   ```javascript
   // src/index.js
   console.log('🔄 Server reloaded at:', new Date().toISOString());
   ```

4. **Check sync is working**
   ```bash
   # Add a comment to any file
   echo "// test" >> src/index.js
   
   # Should see restart in logs immediately
   ```

---

## 🎯 Summary

| Component | Purpose | Location |
|-----------|---------|----------|
| Volume Mount | Sync files | `docker-compose.yml` |
| Nodemon | Detect changes | `package.json` / `Dockerfile` |
| CMD | Start nodemon | `Dockerfile` |

**The Magic Formula**:
```
Volume Mount + Nodemon + Dev Mode = Auto-Reload! 🎉
```

When you save a file:
1. Volume mount syncs it to container (instant)
2. Nodemon detects the change (1-2 seconds)
3. Server restarts with new code (1-2 seconds)
4. You test immediately! (no docker rebuild needed)

