# Order Management System (OMS) Backend

A production-style Express.js backend for managing orders, products, inventory, customers, and payments.

## 📋 What's Included

- **Express.js** - Fast web framework for Node.js
- **PostgreSQL** - Database for storing data
- **Docker** - Containerization for easy deployment
- **Basic API** - Health checks and starter endpoints

## 📁 Project Structure

```
express/
├── src/
│   └── index.js          # Main Express server
├── docker-compose.yml    # Docker configuration
├── Dockerfile           # How to build the app
├── package.json         # Node.js dependencies
├── .env                 # Environment variables (you'll create this)
├── .gitignore          # Git ignore rules
└── .dockerignore       # Docker ignore rules
```

## 🚀 Step-by-Step Setup

### Step 1: Create .env File

Create a file named `.env` in the root directory with this content:

```
# Database Configuration
POSTGRES_USER=oms_user
POSTGRES_PASSWORD=oms_password
POSTGRES_DB=oms_database

# Database Connection String (used by Express app)
DATABASE_URL=postgresql://oms_user:oms_password@db:5432/oms_database

# Application Configuration
NODE_ENV=development
PORT=3000
```

**What this does:** Sets up environment variables for database credentials and app configuration.

---

### Step 2: Install Docker Desktop

If you don't have Docker installed:
- Download from: https://www.docker.com/products/docker-desktop
- Install and start Docker Desktop

**What this does:** Docker runs your app and database in containers.

---

### Step 3: Build and Start Everything

Open terminal in this directory and run:

```bash
docker-compose up --build
```

**What this does:**
- Builds your Express app Docker image
- Downloads PostgreSQL image
- Starts both containers
- Creates a network so they can talk to each other

You'll see logs from both services. Wait until you see:
```
🚀 OMS Backend server running on port 3000
```

---

### Step 4: Test the API

Open your browser or use `curl`:

**Health Check:**
```
http://localhost:3000/health
```

**Database Health:**
```
http://localhost:3000/health/db
```

**API Info:**
```
http://localhost:3000/api
```

---

### Step 5: Stop Everything

Press `Ctrl+C` in the terminal, then run:

```bash
docker-compose down
```

**What this does:** Stops and removes the containers (but keeps your data).

---

## 🔧 Useful Commands

### Start in Background (Detached Mode)
```bash
docker-compose up -d
```

### View Logs
```bash
docker-compose logs -f
```

### Stop Everything
```bash
docker-compose down
```

### Stop Everything + Delete Data
```bash
docker-compose down -v
```

### Rebuild After Code Changes
```bash
docker-compose up --build
```

### Access PostgreSQL Database
```bash
docker exec -it oms-postgres psql -U oms_user -d oms_database
```

---

## 📦 What Each File Does

### `package.json`
Lists all the Node.js packages your project needs:
- **express** - Web framework
- **pg** - PostgreSQL client
- **dotenv** - Loads environment variables
- **cors** - Allows cross-origin requests
- **helmet** - Security headers

### `Dockerfile`
Instructions for Docker to build your Express app:
1. Uses Node.js 18
2. Copies package.json
3. Installs dependencies
4. Copies your code
5. Starts the server

### `docker-compose.yml`
Defines two services:
1. **oms-backend** - Your Express app (port 3000)
2. **db** - PostgreSQL database (port 5435 → 5432)

Both run on the same network so they can communicate.

### `src/index.js`
Main Express server with:
- Database connection using `pg` library
- Three basic endpoints (`/health`, `/health/db`, `/api`)
- Error handling
- Security middleware (helmet, cors)

---

## 🎯 Next Steps

Now that you have the basic setup working, you can add:

1. **Database Migrations** - Create tables (products, orders, customers)
2. **API Routes** - Add endpoints for CRUD operations
3. **Authentication** - Add JWT or session-based auth
4. **Validation** - Validate incoming requests
5. **Tests** - Add unit and integration tests

---

## 🐛 Troubleshooting

### Port already in use
If port 3000 or 5435 is already in use, change it in `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Use 3001 instead of 3000
```

### Database connection fails
Check that:
1. PostgreSQL container is running: `docker ps`
2. Environment variables match in `.env`
3. Database had time to initialize (wait 10 seconds)

### Can't connect to Docker
Make sure Docker Desktop is running.

---

## 📚 Learning Resources

- **Express.js Docs:** https://expressjs.com/
- **PostgreSQL Docs:** https://www.postgresql.org/docs/
- **Docker Docs:** https://docs.docker.com/
- **Node.js pg library:** https://node-postgres.com/

---

## 📝 Environment Variables Explained

| Variable | What It Does |
|----------|-------------|
| `POSTGRES_USER` | Database username |
| `POSTGRES_PASSWORD` | Database password |
| `POSTGRES_DB` | Database name |
| `DATABASE_URL` | Full connection string for Express |
| `NODE_ENV` | Environment (development/production) |
| `PORT` | Port Express runs on |

---

## 🎉 You're All Set!

You now have a working Express.js backend with PostgreSQL running in Docker. Start building your Order Management System features! 🚀

