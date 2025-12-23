# Visual Architecture Guide

## 🏗️ Complete System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         YOUR MAC (HOST)                         │
│                                                                 │
│  📁 /Users/shamily/Sandbox/node/express/                       │
│  │                                                              │
│  ├── 📄 docker-compose.yml ─────┐                             │
│  │                               │                              │
│  ├── 📁 src/                     │                             │
│  │   ├── index.js               │ Volume Mount                 │
│  │   └── users/                  │ (Live Sync)                 │
│  │       ├── users.routes.js     │                             │
│  │       ├── users.controller.js │                             │
│  │       ├── users.service.js    │                             │
│  │       └── users.db.js         │                             │
│  │                               │                              │
│  └── 📁 migrations/              │                             │
│      └── 001_create_users.sql   │                             │
│                                  │                              │
└──────────────────────────────────┼──────────────────────────────┘
                                   │
                                   │ Docker Compose
                                   │ Creates & Links:
                                   │
        ┌──────────────────────────┼──────────────────────────────┐
        │                          │                              │
        ▼                          ▼                              │
┌────────────────┐        ┌────────────────┐                     │
│   CONTAINER    │        │   CONTAINER    │                     │
│  oms-backend   │◄──────►│  oms-postgres  │                     │
│                │Network │                │                     │
│ Port: 3000     │        │ Port: 5432     │                     │
└────────────────┘        └────────────────┘                     │
        │                          │                              │
        │                          │                              │
        ▼                          ▼                              │
   Host: 3000               Host: 5435                           │
   (You access)             (You access)                         │
```

---

## 🔄 Auto-Reload Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│ STEP 1: You Edit a File                                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                    Edit src/index.js
                    Press Cmd+S (Save)
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 2: Volume Mount Syncs File (Instant)                      │
│                                                                 │
│  Mac: ./src/index.js  ═══════►  Container: /app/src/index.js  │
│                      Volume Mount                               │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 3: Nodemon Detects Change (~1 second)                     │
│                                                                 │
│  [nodemon] File changed: /app/src/index.js                     │
│  [nodemon] restarting due to changes...                        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 4: Nodemon Kills Old Process                              │
│                                                                 │
│  Kill: node src/index.js (PID: 123)                           │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 5: Nodemon Starts New Process                             │
│                                                                 │
│  [nodemon] starting `node src/index.js`                        │
│  🚀 OMS Backend server running on port 3000                    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 6: Server Ready! (Total: 2-3 seconds)                     │
│                                                                 │
│  You can now test your changes!                                │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Migration Flow

```
┌─────────────────────────────────────────────────────────────────┐
│ STEP 1: Create Migration File                                  │
│                                                                 │
│  migrations/001_create_users_table.sql                         │
│  ┌─────────────────────────────────────┐                      │
│  │ CREATE TABLE users (                │                       │
│  │   id SERIAL PRIMARY KEY,            │                       │
│  │   username VARCHAR(255),            │                       │
│  │   email VARCHAR(255) UNIQUE         │                       │
│  │ );                                  │                       │
│  └─────────────────────────────────────┘                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 2: Run Migration Command                                  │
│                                                                 │
│  $ docker exec -i oms-postgres psql \                          │
│      -U oms_user -d oms_database < migrations/001_*.sql        │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 3: SQL Executed in Container                              │
│                                                                 │
│  ┌─────────────────────┐                                       │
│  │  PostgreSQL         │                                       │
│  │  oms-postgres       │                                       │
│  │                     │                                       │
│  │  CREATE TABLE ✓     │                                       │
│  │  INSERT DATA ✓      │                                       │
│  └─────────────────────┘                                       │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│ STEP 4: Table Created!                                         │
│                                                                 │
│  Output: CREATE TABLE                                          │
│          INSERT 0 2                                            │
│                                                                 │
│  oms_database=# \dt                                            │
│         List of relations                                      │
│   Schema |  Name  | Type  |  Owner                            │
│  --------+--------+-------+----------                          │
│   public | users  | table | oms_user                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 📁 Project Structure with Data Flow

```
express/
│
├── docker-compose.yml ──────────┐ Orchestrates everything
│                                │
├── Dockerfile ──────────────────┤ Defines backend image
│                                │
├── package.json ────────────────┤ npm dependencies
│                                │
├── .env ────────────────────────┤ Environment variables
│   │                            │
│   ├─ DATABASE_URL ────────────►│ Used by Express
│   ├─ POSTGRES_USER ───────────►│ Used by PostgreSQL
│   └─ POSTGRES_PASSWORD ───────►│ Used by PostgreSQL
│                                │
├── migrations/ ─────────────────┤ Database schema
│   └── 001_create_users.sql    │
│                                │
└── src/ ◄───────────────────────┤ Volume mounted!
    │                            │ (Live sync to container)
    ├── index.js ────────────────┤ Express app entry
    │   │                        │
    │   ├─ Loads: dotenv         │
    │   ├─ Creates: Express app  │
    │   ├─ Creates: Pool (pg)    │
    │   └─ Mounts: /api/users    │
    │                            │
    └── users/                   │
        ├── users.routes.js ─────┤ Router Layer
        │      │                 │
        │      └─ GET  /         │
        │      └─ POST /         │
        │                        │
        ├── users.controller.js ─┤ Controller Layer
        │      │                 │
        │      ├─ getAllUsers()  │
        │      └─ createUser()   │
        │                        │
        ├── users.service.js ────┤ Service Layer
        │      │                 │
        │      ├─ Validation     │
        │      └─ Business Logic │
        │                        │
        └── users.db.js ─────────┤ Database Layer
               │                 │
               ├─ findAll()      │
               └─ create()       │
                      │          │
                      ▼          │
              PostgreSQL ◄───────┘
              (oms-postgres container)
```

---

## 🔌 Network Communication

```
┌──────────────────────────────────────────────────────────────────┐
│                    Docker Network: oms-network                   │
│                           (bridge mode)                          │
│                                                                  │
│  ┌────────────────────┐              ┌─────────────────────┐   │
│  │   oms-backend      │              │   oms-postgres      │   │
│  │                    │              │                     │   │
│  │  Container IP:     │              │  Container IP:      │   │
│  │  172.18.0.3        │◄────────────►│  172.18.0.2        │   │
│  │                    │   Internal   │                     │   │
│  │  hostname: backend │   Network    │  hostname: db       │   │
│  │                    │              │                     │   │
│  │  Connects to:      │              │  Listens on:        │   │
│  │  db:5432 ─────────►│              │  port 5432          │   │
│  └────────────────────┘              └─────────────────────┘   │
│         │                                      │                │
│         │ Port forward                         │ Port forward   │
│         │ 3000:3000                            │ 5435:5432     │
└─────────┼──────────────────────────────────────┼────────────────┘
          │                                      │
          ▼                                      ▼
    localhost:3000                         localhost:5435
    (Your browser/curl)                    (Your DB client)
```

**Important**: 
- **Inside containers**: Use `db:5432` (service name)
- **From your Mac**: Use `localhost:5435` (port forward)

---

## 🎯 Request Flow (GET /api/users)

```
1. Browser/Curl
   │
   │ GET http://localhost:3000/api/users
   ▼
2. Docker Port Forward (3000:3000)
   │
   ▼
3. Express App (oms-backend container)
   │
   │ app.use('/api/users', createUsersRouter(pool))
   ▼
4. Users Router (users.routes.js)
   │
   │ router.get('/', ...)
   ▼
5. Users Controller (users.controller.js)
   │
   │ getAllUsers(req, res)
   ▼
6. Users Service (users.service.js)
   │
   │ getAllUsers()
   │ ├─ Validation
   │ └─ Call DB layer
   ▼
7. Users DB (users.db.js)
   │
   │ findAll()
   │ pool.query('SELECT * FROM users')
   ▼
8. PostgreSQL (oms-postgres container)
   │
   │ Execute query via network: db:5432
   │ Return rows
   ▼
9. Response Flows Back Up
   │
   │ DB → Service → Controller → Router → Express
   ▼
10. Browser/Curl receives JSON
    │
    └─ [{"id":1,"username":"john",...}]
```

---

## 🔄 Volume Mount Visualization

```
YOUR MAC FILESYSTEM              CONTAINER FILESYSTEM
────────────────────             ────────────────────

/Users/shamily/                  /app/
  Sandbox/node/express/            │
    │                              │
    ├── src/ ◄═══════════════════►├── src/
    │   ├── index.js               │   ├── index.js
    │   └── users/                 │   └── users/
    │       ├── users.routes.js    │       ├── users.routes.js
    │       ├── users.controller   │       ├── users.controller
    │       ├── users.service.js   │       ├── users.service.js
    │       └── users.db.js        │       └── users.db.js
    │                              │
    │ (These are the SAME files!)  │
    │ (Two-way sync via volume)    │
    │                              │
    ├── node_modules/              ├── node_modules/ ◄─ PROTECTED
    │   (Mac version)              │   (Linux version)
    │                              │   (Anonymous volume)
    │                              │
    └── package.json               └── package.json
        (Source)                       (Copied during build)
```

**Key Points**:
- `src/` folder is **shared** (same files)
- `node_modules/` is **separate** (different OS binaries)
- Changes in `src/` on Mac → instantly in container
- Changes in container → instantly on Mac

---

## 🚦 Lifecycle Comparison

### **Before (Without Auto-Reload)**
```
Edit file → Save
    ↓
docker compose down        (10 seconds)
    ↓
docker compose up --build  (60 seconds)
    ↓
Wait for startup           (10 seconds)
    ↓
Test changes               Total: ~80 seconds
```

### **After (With Auto-Reload)**
```
Edit file → Save
    ↓
Volume syncs (instant)
    ↓
Nodemon restarts (2 seconds)
    ↓
Test changes               Total: ~2 seconds
```

**40x faster!** 🚀

---

## 📊 Component Interaction Matrix

```
┌──────────────┬──────────┬───────────┬─────────┬──────────┐
│ Component    │ Talks To │ Protocol  │ Port    │ Purpose  │
├──────────────┼──────────┼───────────┼─────────┼──────────┤
│ Browser      │ Backend  │ HTTP      │ 3000    │ API Req  │
│ Backend      │ Postgres │ TCP/IP    │ db:5432 │ DB Query │
│ Your Mac     │ Postgres │ TCP/IP    │ 5435    │ Admin    │
│ Volume Mount │ Backend  │ Bind      │ N/A     │ File Sync│
│ Nodemon      │ Backend  │ Process   │ N/A     │ Restart  │
└──────────────┴──────────┴───────────┴─────────┴──────────┘
```

---

## 🎓 Mental Model

Think of the system as:

**Volume Mount** = Window between two rooms
- Changes on one side → visible on other side
- Instant, no copying needed

**Nodemon** = Guard watching the window
- Sees changes through window
- Alerts the system to restart

**Docker Compose** = Building Manager
- Builds the rooms (containers)
- Connects them with doors (network)
- Installs windows (volumes)

**Migration Files** = Building Blueprints
- Defines structure (tables)
- Applied once to set up
- Can be replayed to rebuild

---

Hope this helps visualize everything! 🎨

