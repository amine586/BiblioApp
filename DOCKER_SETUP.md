# Docker Setup - BiblioApp Full Stack

## ✅ Status: Everything is Working

Your application is now fully containerized and running:
- **Frontend (Angular SSR)**: http://localhost:4000
- **Backend (WildFly + JAX-RS)**: http://localhost:8080/api
- **Database (MySQL 8.4)**: Running internally (accessible from containers)

---

## 📦 Architecture Overview

```
┌─────────────────────────────────────────────────────┐
│                   Docker Compose                    │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────┐    ┌──────────────┐             │
│  │   Frontend   │───▶│   Backend    │             │
│  │  (Node SSR)  │    │  (WildFly)   │             │
│  │   Port 4000  │    │   Port 8080  │             │
│  └──────────────┘    └──────┬───────┘             │
│                              │                     │
│                              ▼                     │
│                      ┌──────────────┐             │
│                      │    MySQL     │             │
│                      │   Port 3306  │             │
│                      └──────────────┘             │
│                                                     │
└─────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### 1. Build all images
```bash
cd c:\Users\kokon\OneDrive\Bureau\bib
docker compose build
```

### 2. Start the stack
```bash
docker compose up -d
```

### 3. View logs
```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mysql
```

### 4. Check status
```bash
docker compose ps
```

### 5. Stop the stack
```bash
docker compose down
```

### 6. Stop and remove volumes (⚠️ deletes data)
```bash
docker compose down -v
```

---

## 🧪 Testing the Application

### Backend API Tests
```bash
# Get all books (should return empty array initially)
curl http://localhost:8080/api/books

# Register a user
curl -X POST http://localhost:8080/api/users/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"testuser\",\"password\":\"test123\",\"email\":\"test@example.com\",\"role\":\"USER\"}"

# Login
curl -X POST http://localhost:8080/api/users/login ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"testuser\",\"password\":\"test123\"}"
```

### Frontend Access
Open your browser and navigate to:
- **Main App**: http://localhost:4000
- **Backend API**: http://localhost:8080/api/books
- **WildFly Admin**: http://localhost:9990 (only accessible from inside container)

---

## 🔧 Configuration Details

### Environment Variables

#### Backend (WildFly)
- `DB_HOST`: mysql
- `DB_PORT`: 3306
- `DB_NAME`: biblio
- `DB_USER`: biblio
- `DB_PASSWORD`: biblio
- `UPLOAD_DIR`: /app/uploads

#### Frontend (Angular SSR)
- `PORT`: 4000
- `API_URL`: http://backend:8080

#### MySQL
- `MYSQL_ROOT_PASSWORD`: root
- `MYSQL_DATABASE`: biblio
- `MYSQL_USER`: biblio
- `MYSQL_PASSWORD`: biblio

### Volumes
- `mysql_data`: Persists MySQL database data
- `book_uploads`: Persists book cover images uploaded via API

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check logs for errors
docker compose logs backend

# Common issues:
# 1. MySQL not ready: Wait 10-15 seconds after 'docker compose up'
# 2. Port 8080 in use: Stop other services using this port
```

### Frontend can't reach backend
```bash
# Verify backend is running
docker compose ps

# Test API from host
curl http://localhost:8080/api/books

# Check frontend logs
docker compose logs frontend
```

### Database connection errors
```bash
# Restart MySQL and wait for healthy status
docker compose restart mysql
docker compose ps

# MySQL should show "(healthy)" status
```

### Reset everything
```bash
# Stop all containers
docker compose down

# Remove all volumes (⚠️ deletes all data!)
docker compose down -v

# Rebuild and start fresh
docker compose build
docker compose up -d
```

---

## 📁 Project Structure

```
bib/
├── docker-compose.yml          # Orchestrates all services
├── demo/                       # Backend (Java/WildFly)
│   ├── Dockerfile             # Multi-stage build: Maven → WildFly
│   ├── docker/
│   │   ├── entrypoint.sh      # Configures datasource at startup
│   │   └── module.xml         # MySQL driver module definition
│   ├── pom.xml
│   └── src/
│       └── main/java/com/example/demo/
│           ├── model/         # JPA entities (Book, User, Loan)
│           ├── rest/          # JAX-RS resources
│           └── service/       # Business logic (ImageService fixed)
├── biblioApp/                  # Frontend (Angular SSR)
│   ├── Dockerfile             # Multi-stage build: npm install → Node runtime
│   ├── .dockerignore
│   ├── package.json
│   └── src/
│       ├── server.ts          # Express SSR server with /api proxy
│       └── app/               # Angular components
└── DOCKER_SETUP.md            # This file
```

---

## 🔄 Development Workflow

### Making changes to backend code
```bash
# 1. Edit Java files in demo/src/
# 2. Rebuild backend image
docker compose build backend

# 3. Restart backend container
docker compose up -d backend

# 4. Watch logs
docker compose logs -f backend
```

### Making changes to frontend code
```bash
# 1. Edit TypeScript/Angular files in biblioApp/src/
# 2. Rebuild frontend image
docker compose build frontend

# 3. Restart frontend container
docker compose up -d frontend

# 4. Watch logs
docker compose logs -f frontend
```

### Database migrations
```bash
# Currently using Hibernate auto-update (hibernate.hbm2ddl.auto=update)
# Schema changes are applied automatically on backend startup
# For production, consider using Liquibase or Flyway
```

---

## ⚙️ Advanced Configuration

### Custom ports
Edit `docker-compose.yml`:
```yaml
services:
  backend:
    ports:
      - "9090:8080"  # Change host port to 9090

  frontend:
    ports:
      - "3000:4000"  # Change host port to 3000
```

### Expose MySQL to host (for GUI clients)
```yaml
services:
  mysql:
    ports:
      - "3307:3306"  # Avoid conflicts with local MySQL
```
Then connect with: `mysql -h 127.0.0.1 -P 3307 -u biblio -pbiblio biblio`

### Production optimizations
1. **Remove dev dependencies** from frontend Dockerfile
2. **Use health checks** for better orchestration
3. **Add nginx** as a reverse proxy
4. **Set resource limits**:
   ```yaml
   deploy:
     resources:
       limits:
         cpus: '2'
         memory: 2G
   ```

---

## 📊 Monitoring

### Check container resource usage
```bash
docker stats
```

### Access container shell
```bash
# Backend
docker compose exec backend bash

# Frontend
docker compose exec frontend sh

# MySQL
docker compose exec mysql bash
```

### View database directly
```bash
docker compose exec mysql mysql -u biblio -pbiblio biblio

# Inside MySQL shell:
SHOW TABLES;
SELECT * FROM Book;
SELECT * FROM User;
SELECT * FROM Loan;
```

---

## ✅ What Was Fixed

1. **Backend Deployment**: Changed WAR name from `BackendLib.war` to `ROOT.war` so API is served at `/api` (not `/BackendLib/api`)

2. **Upload Directory**: Modified `ImageService.java` to use environment variable `UPLOAD_DIR=/app/uploads` instead of hardcoded Windows path

3. **Upload Permissions**: Created `/app/uploads` directory in Dockerfile with proper ownership (`jboss:jboss`) so WildFly can write images

4. **Volume Persistence**: Added `book_uploads` volume to persist uploaded book images across container restarts

5. **Database Initialization**: Entrypoint script properly configures MySQL driver and datasource before WildFly starts

6. **SSR Proxy**: Added `http-proxy-middleware` to Angular SSR server to forward `/api/*` requests to backend

---

## 🎯 Next Steps

- [ ] Add an admin user seed script for initial login
- [ ] Configure CORS properly for production
- [ ] Add nginx reverse proxy for SSL termination
- [ ] Set up CI/CD pipeline (GitHub Actions)
- [ ] Add health check endpoints (`/api/health`)
- [ ] Implement database backups (mysqldump cron job)
- [ ] Add monitoring (Prometheus + Grafana)

---

## 📞 Support

If you encounter issues:

1. Check logs: `docker compose logs -f`
2. Verify status: `docker compose ps`
3. Test API: `curl http://localhost:8080/api/books`
4. Restart: `docker compose restart`
5. Full reset: `docker compose down -v && docker compose up -d`

**All services are now running successfully! 🎉**
